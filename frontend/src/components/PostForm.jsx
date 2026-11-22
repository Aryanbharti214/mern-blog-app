import React, { useState } from 'react';
import { Send, Image, Tag, User, Bookmark } from 'lucide-react';

const CATEGORIES = [
  'Technology',
  'Cloud & DevOps',
  'Web Development',
  'React & Node',
  'General',
];

const DEFAULT_COVER = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80';

const PostForm = ({ initialData = {}, onSubmit, isSubmitting = false, submitLabel = 'Publish Post' }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [content, setContent] = useState(initialData.content || '');
  const [author, setAuthor] = useState(initialData.author || 'Aryan Bharti');
  const [category, setCategory] = useState(initialData.category || 'Technology');
  const [tags, setTags] = useState(Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '');
  const [coverImage, setCoverImage] = useState(initialData.coverImage || DEFAULT_COVER);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const parsedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      author: author.trim() || 'Aryan Bharti',
      category,
      tags: parsedTags,
      coverImage: coverImage.trim() || DEFAULT_COVER,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Article Title <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          required
          placeholder="e.g., Deploying MERN Microservices on Google Cloud Run"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-900"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center space-x-1.5">
            <User className="w-4 h-4 text-slate-500" />
            <span>Author Name</span>
          </label>
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center space-x-1.5">
            <Bookmark className="w-4 h-4 text-slate-500" />
            <span>Category</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-900 bg-white"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center space-x-1.5">
            <Tag className="w-4 h-4 text-slate-500" />
            <span>Tags (comma separated)</span>
          </label>
          <input
            type="text"
            placeholder="docker, mern, cloud-run, react"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center space-x-1.5">
            <Image className="w-4 h-4 text-slate-500" />
            <span>Cover Image URL</span>
          </label>
          <input
            type="url"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Article Body (Markdown / Text) <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={10}
          required
          placeholder="Share your technical insights, architectural decisions, and container configuration details..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-900 font-mono text-sm leading-relaxed"
        />
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span>{isSubmitting ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
};

export default PostForm;
