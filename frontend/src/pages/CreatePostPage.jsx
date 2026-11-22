import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createPost } from '../api/postsApi';
import PostForm from '../components/PostForm';
import { ArrowLeft, AlertCircle } from 'lucide-react';

const CreatePostPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState('');

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      navigate(`/posts/${data.data._id}`);
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Failed to create post. Please try again.');
    },
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <Link
        to="/"
        className="inline-flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Articles</span>
      </Link>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Publish New Article
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Share technical tutorials, architecture decisions, or engineering experiences.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center space-x-2 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <PostForm
          onSubmit={(postData) => mutation.mutate(postData)}
          isSubmitting={mutation.isPending}
          submitLabel="Publish Article"
        />
      </div>
    </div>
  );
};

export default CreatePostPage;
