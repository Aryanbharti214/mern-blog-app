import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPostById, deletePost, likePost } from '../api/postsApi';
import Spinner from '../components/Spinner';
import { ArrowLeft, Clock, User, Heart, Edit, Trash2, Calendar, AlertCircle } from 'lucide-react';

const PostDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['post', id],
    queryFn: () => fetchPostById(id),
  });

  const post = data?.data;

  const deleteMutation = useMutation({
    mutationFn: () => deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      navigate('/');
    },
  });

  const likeMutation = useMutation({
    mutationFn: () => likePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  if (isLoading) return <Spinner size="lg" />;

  if (isError || !post) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Post Not Found</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {error?.message || 'The article you are looking for does not exist or has been removed.'}
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className="max-w-3xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            to={`/posts/edit/${post._id}`}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this article?')) {
                deleteMutation.mutate();
              }
            }}
            disabled={deleteMutation.isPending}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition border border-rose-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </div>

      <header className="space-y-4">
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
            {post.category}
          </span>
          {post.tags &&
            post.tags.map((tag, idx) => (
              <span key={idx} className="px-2.5 py-0.5 rounded-full text-xs text-slate-600 bg-slate-100">
                #{tag}
              </span>
            ))}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 pt-2 border-b border-slate-200 pb-4">
          <span className="flex items-center space-x-1.5 font-medium text-slate-800">
            <User className="w-4 h-4 text-slate-400" />
            <span>{post.author}</span>
          </span>
          <span>•</span>
          <span className="flex items-center space-x-1.5">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{formattedDate}</span>
          </span>
          <span>•</span>
          <span className="flex items-center space-x-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{post.readTimeMinutes} min read</span>
          </span>
        </div>
      </header>

      {post.coverImage && (
        <div className="rounded-2xl overflow-hidden shadow-md max-h-96">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="prose prose-indigo max-w-none text-slate-800 text-base leading-relaxed whitespace-pre-line bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
        {post.content}
      </div>

      <div className="flex items-center justify-between p-4 bg-slate-100 rounded-xl">
        <div className="text-sm font-medium text-slate-600">
          Did you find this article helpful?
        </div>
        <button
          onClick={() => likeMutation.mutate()}
          disabled={likeMutation.isPending}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 shadow-sm transition active:scale-95"
        >
          <Heart className={`w-4 h-4 ${post.likes > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
          <span>Like ({post.likes || 0})</span>
        </button>
      </div>
    </article>
  );
};

export default PostDetailPage;
