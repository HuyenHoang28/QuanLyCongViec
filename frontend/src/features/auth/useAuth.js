import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getMe, login, register } from '../../api/auth.js';
import { clearToken, getToken, setToken } from '../../api/client.js';

export const ME_QUERY_KEY = ['auth', 'me'];

export function useCurrentUser() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: getMe,
    enabled: Boolean(getToken()),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setToken(data.access_token);
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}

// Đăng ký xong đăng nhập luôn bằng chính thông tin vừa nhập.
export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values) => {
      await register(values);
      return login({ email: values.email, password: values.password });
    },
    onSuccess: (data) => {
      setToken(data.access_token);
      queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => {
    clearToken();
    queryClient.clear();
  };
}

export function displayNameOf(user) {
  return user?.display_name || user?.email || '';
}
