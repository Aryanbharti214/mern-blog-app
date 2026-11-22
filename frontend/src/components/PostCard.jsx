import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Clock, User, ArrowRight, Tag } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { likePost } from '../api/postsApi';

const PostCard = ({ post }) => {
  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: () => likePost(post._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['post', post._id] });
    },
  });

  const categoryColors = {
    'Technology': 'bg-blue-50 text-blue-700 border-blue-200',
    'Cloud & DevOps': 'bg-purple-50 text-purple-700 border-purple-200',
    'Web Development': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'React & Node': 'bg-cyan-50 text-cyan-700 border-cyan-200',
    'General': 'bg-slate-50 text-slate-700 border-slate-200',
  };

  const badgeClass = categoryColors[post.category] || categoryColors.General;

  return (
    <article className="flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition duration-200 overflow-hidden group">
      {post.coverImage && (
        <div className="relative h-48 w-full overflow-hidden bg-slate-100">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80';
            }}
          />
          <div className="absolute top-3 left-3">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass} backdrop-blur-md`}>
              {post.category}
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-3 text-xs text-slate-500 mb-2.5">
            <span className="flex items-center space-x-1">
              <User className="w-3.5 h-3.5" />
              <span>{post.author || 'Aryan Bharti'}</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.readTimeMinutes || 3} min read</span>
            </span>
          </div>

          <Link to={`/posts/${post._id}`}>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition line-clamp-2 leading-snug">
              {post.title}
            </h3>
          </Link>

          <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
            {post.content}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => likeMutation.mutate()}
              disabled={likeMutation.isPending}
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 transition p-1.5 rounded-lg hover:bg-rose-50"
              title="Like this post"
            >
              <Heart
                className={`w-4 h-4 ${post.likes > 0 ? 'fill-rose-500 text-rose-500' : ''}`}
              />
              <span>{post.likes || 0}</span>
            </button>

            {post.tags && post.tags.length > 0 && (
              <span className="hidden sm:inline-flex items-center space-x-1 text-xs text-slate-400">
                <Tag className="w-3 h-3" />
                <span>{post.tags[0]}</span>
              </span>
            )}
          </div>

          <Link
            to={`/posts/${post._id}`}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
          >
            <span>Read More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
