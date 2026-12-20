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

// Login và register đều trả { access_token, user }: lưu token và đặt sẵn user vào cache.
function useTokenMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      setToken(data.access_token);
      queryClient.setQueryData(ME_QUERY_KEY, data.user);
    },
  });
}

export function useLogin() {
  return useTokenMutation(login);
}

export function useRegister() {
  return useTokenMutation(register);
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => {
    clearToken();
    queryClient.clear();
  };
}

export function displayNameOf(user) {
  return user?.full_name || user?.email || '';
}
