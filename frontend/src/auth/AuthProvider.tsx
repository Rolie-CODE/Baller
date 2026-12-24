import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authApi } from "@/api/endpoints";
import { setUnauthorizedHandler } from "@/api/client";
import { getToken, setToken } from "./session";
import { AuthContext, type AuthContextValue, type RegisterInput } from "./context";
import { keys } from "@/lib/queryKeys";

/** Queries that belong to the signed-in user and must not survive a logout. */
const PRIVATE_KEYS = [keys.me, keys.myProfileRoot, keys.mySchoolRoot];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setTokenState] = useState<string | null>(() => getToken());

  const meQuery = useQuery({
    queryKey: keys.me,
    queryFn: authApi.me,
    enabled: !!token,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const clearSession = useCallback(() => {
    setToken(null);
    setTokenState(null);
    for (const key of PRIVATE_KEYS) queryClient.removeQueries({ queryKey: key });
  }, [queryClient]);

  const logout = useCallback<AuthContextValue["logout"]>(
    (opts) => {
      clearSession();
      if (!opts?.silent) {
        toast.success("You're logged out. See you on the court.");
        navigate("/");
      }
    },
    [clearSession, navigate],
  );

  // Any 401 on an authenticated request: end the session and send the user to log in,
  // remembering where they were so we can bring them back.
  const locationRef = useRef(location);
  useEffect(() => {
    locationRef.current = location;
  }, [location]);
  useEffect(() => {
    let handling = false;
    setUnauthorizedHandler(() => {
      if (handling) return;
      handling = true;
      clearSession();
      const { pathname, search } = locationRef.current;
      const next = pathname.startsWith("/login") ? "" : `?next=${encodeURIComponent(pathname + search)}`;
      toast.message("Your session has ended. Please log in again.");
      navigate(`/login${next}`, { replace: true });
      setTimeout(() => (handling = false), 1000);
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession, navigate]);

  const login = useCallback<AuthContextValue["login"]>(
    async (usernameOrEmail, password) => {
      const { access_token } = await authApi.login({ username_or_email: usernameOrEmail.trim(), password });
      setToken(access_token);
      try {
        const me = await authApi.me();
        queryClient.setQueryData(keys.me, me);
        setTokenState(access_token);
        return me;
      } catch (err) {
        setToken(null);
        throw err;
      }
    },
    [queryClient],
  );

  const register = useCallback<AuthContextValue["register"]>(
    async (input: RegisterInput) => {
      await authApi.register({ ...input, username: input.username.trim(), email: input.email.trim() });
      return login(input.username, input.password);
    },
    [login],
  );

  const value = useMemo<AuthContextValue>(() => {
    const user = token ? (meQuery.data ?? null) : null;
    const status = !token ? "anonymous" : user ? "authenticated" : meQuery.isError ? "anonymous" : "loading";
    return { user, status, login, register, logout };
  }, [token, meQuery.data, meQuery.isError, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
