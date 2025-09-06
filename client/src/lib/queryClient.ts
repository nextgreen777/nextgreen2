import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    // Clone the response so we can try different parsing methods
    const responseClone = res.clone();
    
    try {
      const errorData = await res.json();
      console.log("Error data from server:", errorData);
      // Extract the error message from the JSON response
      const errorMessage = errorData.error || errorData.message || res.statusText;
      console.log("Extracted error message:", errorMessage);
      throw new Error(errorMessage);
    } catch (jsonError) {
      console.log("JSON parsing failed, trying text:", jsonError);
      try {
        // If JSON parsing fails, try to read as text from the cloned response
        const text = await responseClone.text();
        console.log("Text response:", text);
        throw new Error(text || res.statusText);
      } catch (textError) {
        console.log("Text parsing also failed:", textError);
        // If both fail, use status text as fallback
        throw new Error(res.statusText || `HTTP ${res.status}`);
      }
    }
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  // Get auth token from localStorage
  const savedAuth = localStorage.getItem("screenTrade:auth");
  const token = savedAuth ? JSON.parse(savedAuth).token : null;
  
  const headers: Record<string, string> = {};
  
  if (data) {
    headers["Content-Type"] = "application/json";
  }
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Get auth token from localStorage
    const savedAuth = localStorage.getItem("screenTrade:auth");
    const token = savedAuth ? JSON.parse(savedAuth).token : null;
    
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(queryKey.join("/") as string, {
      headers,
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
