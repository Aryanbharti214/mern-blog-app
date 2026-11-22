import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPostById, updatePost } from '../api/postsApi';
import PostForm from '../components/PostForm';
import Spinner from '../components/Spinner';
import { ArrowLeft, AlertCircle } from 'lucide-react';

const EditPostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState('');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['post', id],
    queryFn: () => fetchPostById(id),
  });

  const mutation = useMutation({
    mutationFn: updatePost,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      navigate(`/posts/${res.data._id}`);
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Failed to update post.');
    },
  });

  if (isLoading) return <Spinner size="lg" />;

  if (isError || !data?.data) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Cannot load post for editing</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {error?.message || 'Article not found.'}
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>
      </div>
    );
  }

  const post = data.data;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <Link
        to={`/posts/${id}`}
        className="inline-flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel & Back to Post</span>
      </Link>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Edit Article
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Update your article content, tags, or cover picture.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center space-x-2 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <PostForm
          initialData={post}
          onSubmit={(postData) => mutation.mutate({ id, ...postData })}
          isSubmitting={mutation.isPending}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
};

export default EditPostPage;
