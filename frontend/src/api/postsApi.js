const getBaseUrl = () => {
  const runtimeUrl = typeof window !== 'undefined' && window.ENV && window.ENV.VITE_API_URL;
  const buildUrl = import.meta.env.VITE_API_URL;
  const target = (runtimeUrl || buildUrl || '').replace(/\/$/, '');
  return target ? `${target}/api/posts` : 'http://localhost:5001/api/posts';
};

const BASE_URL = getBaseUrl();

// Fetch all posts with filters
export const fetchPosts = async ({ category = '', search = '', page = 1 }) => {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.append('category', category);
  if (search) params.append('search', search);
  params.append('page', page);
  params.append('limit', 9);

  const res = await fetch(`${BASE_URL}?${params.toString()}`);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to fetch posts' }));
    throw new Error(error.message || 'Failed to fetch posts');
  }
  return res.json();
};

// Fetch single post
export const fetchPostById = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Post not found' }));
    throw new Error(error.message || 'Post not found');
  }
  return res.json();
};

// Create new post
export const createPost = async (postData) => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(postData),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to create post' }));
    throw new Error(error.message || 'Failed to create post');
  }
  return res.json();
};

// Update existing post
export const updatePost = async ({ id, ...postData }) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(postData),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to update post' }));
    throw new Error(error.message || 'Failed to update post');
  }
  return res.json();
};

// Delete post
export const deletePost = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to delete post' }));
    throw new Error(error.message || 'Failed to delete post');
  }
  return res.json();
};

// Like post
export const likePost = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}/like`, {
    method: 'POST',
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to like post' }));
    throw new Error(error.message || 'Failed to like post');
  }
  return res.json();
};
