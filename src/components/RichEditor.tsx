import React, { useState } from 'react';
import { 
  Bold, 
  Italic, 
  Heading1, 
  Heading2, 
  Code, 
  Quote, 
  Image as ImageIcon, 
  Eye, 
  Edit3, 
  Sparkles,
  HelpCircle
} from 'lucide-react';

interface RichEditorProps {
  title: string;
  setTitle: (t: string) => void;
  content: string;
  setContent: (c: string) => void;
  excerpt: string;
  setExcerpt: (e: string) => void;
  category: string;
  setCategory: (c: string) => void;
  tagsString: string;
  setTagsString: (t: string) => void;
  featuredImage: string;
  setFeaturedImage: (f: string) => void;
  status: 'draft' | 'published';
  setStatus: (s: 'draft' | 'published') => void;
  onSave: () => void;
  isSubmitting: boolean;
  saveButtonText: string;
}

const PRESET_CATEGORIES = ['Tech', 'Design', 'Productivity', 'Writing', 'Marketing', 'Lifestyle', 'General'];

const SAMPLE_IMAGE_KEYWORDS = [
  { label: 'Minimal Workspace', url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80' },
  { label: 'Programming Screen', url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80' },
  { label: 'Design Cybersecurity', url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80' },
  { label: 'Creative Writing Layout', url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80' },
  { label: 'Team Brainstorming', url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80' }
];

export default function RichEditor({
  title,
  setTitle,
  content,
  setContent,
  excerpt,
  setExcerpt,
  category,
  setCategory,
  tagsString,
  setTagsString,
  featuredImage,
  setFeaturedImage,
  status,
  setStatus,
  onSave,
  isSubmitting,
  saveButtonText
}: RichEditorProps) {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Core insertion Helper for Markdown helpers
  const insertMarkdown = (syntaxStart: string, syntaxEnd = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);

    const replacement = syntaxStart + (selectedText || 'text') + syntaxEnd;
    const newContent = text.substring(0, start) + replacement + text.substring(end);
    
    setContent(newContent);

    // Reposition cursor
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + syntaxStart.length, start + syntaxStart.length + (selectedText || 'text').length);
    }, 50);
  };

  const insertTemplateBlock = (template: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const text = textarea.value;
    
    const newContent = text.substring(0, start) + "\n" + template + "\n" + text.substring(start);
    setContent(newContent);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Input Controls) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Main Title Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
              Post Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 10 Core Architectural Patterns of modern UI Design"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-3 font-sans text-base font-bold text-gray-905 dark:text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Tab Selection */}
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-850 pb-2">
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-900 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'edit'
                    ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'
                }`}
              >
                <Edit3 className="h-3.5 w-3.5 animate-bounce" />
                <span>Compose Editor</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'preview'
                    ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Live Markdown Preview</span>
              </button>
            </div>

            {activeTab === 'edit' && (
              /* Visual formatting toolbelt */
              <div className="flex items-center space-x-1 flex-wrap gap-y-1">
                <button
                  type="button"
                  onClick={() => insertMarkdown('**', '**')}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-500 dark:text-gray-400"
                  title="Bold Text (**bold**)"
                >
                  <Bold className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown('*', '*')}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-500 dark:text-gray-400"
                  title="Italic (*italic*)"
                >
                  <Italic className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown('## ')}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-500 dark:text-gray-400"
                  title="H2 Header (##)"
                >
                  <Heading1 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown('### ')}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-500 dark:text-gray-400"
                  title="H3 Header (###)"
                >
                  <Heading2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown('`', '`')}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-500 dark:text-gray-400"
                  title="Inline Code (`code`)"
                >
                  <Code className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown('> ')}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-500 dark:text-gray-400"
                  title="Blockquote (> quote)"
                >
                  <Quote className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertTemplateBlock("```tsx\n// Write code blocks here\nconst App = () => <div>Hello</div>;\n```")}
                  className="p-1 text-xs px-2 bg-gray-100 dark:bg-gray-850 rounded text-gray-600 dark:text-gray-300 hover:text-indigo-600 font-semibold"
                  title="Add standard syntax highlighted code boundaries"
                >
                  Code Block
                </button>
              </div>
            )}
          </div>

          {activeTab === 'edit' ? (
            /* Editing Block Area */
            <div>
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your article markdown content here. You can use full structural headings, standard inline quotes, bolding, listings, blockquotes, and code syntaxes easily."
                rows={14}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-3 font-mono text-sm leading-relaxed text-gray-800 dark:text-gray-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <div className="mt-1.5 flex items-center space-x-1 text-xs text-gray-400">
                <HelpCircle className="h-3.5 w-3.5 text-gray-400" />
                <span>Supports complete Markdown formatting natively for blog display.</span>
              </div>
            </div>
          ) : (
            /* Live Previews Panel */
            <div className="prose dark:prose-invert max-w-none rounded-xl border border-dashed border-gray-200 dark:border-gray-850 bg-gray-50/50 dark:bg-gray-900/20 px-5 py-6 min-h-[330px]">
              {content ? (
                <div className="space-y-4">
                  <h1 className="text-2xl font-bold text-gray-950 dark:text-white border-b border-gray-150 dark:border-gray-800 pb-2">{title || "Untitled Preview"}</h1>
                  <p className="text-xs font-mono text-gray-405">Category: <span className="text-indigo-600 dark:text-cyan-400">{category}</span></p>
                  
                  {/* Clean custom markdown simulator layout for token safety */}
                  <div className="text-sm leading-relaxed text-gray-850 dark:text-gray-200 whitespace-pre-wrap">
                    {content}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Eye className="h-8 w-8 mb-2 animate-pulse" />
                  <span>No content drafted yet. Begin composing to preview!</span>
                </div>
              )}
            </div>
          )}

          {/* Excerpt Summary Option */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
              Short Description / Excerpt (Fills the homepage preview)
            </label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Provide a quick 2-3 sentence overview of this article to hook readers from the dashboard grids..."
              rows={3}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-3 text-sm text-gray-800 dark:text-gray-200 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

        </div>

        {/* Right Column (Meta Configuration Panels) */}
        <div className="space-y-6">
          {/* Publication options */}
          <div className="rounded-2xl border border-gray-100 dark:border-gray-850 bg-white dark:bg-gray-900 p-5 space-y-4">
            <h4 className="font-sans font-bold text-sm text-gray-900 dark:text-white">Publication Status</h4>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                <input
                  type="radio"
                  name="editor-status"
                  value="published"
                  checked={status === 'published'}
                  onChange={() => setStatus('published')}
                  className="text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Published</p>
                  <p className="text-[11px] text-gray-400">Instantly visible in public landing grids.</p>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                <input
                  type="radio"
                  name="editor-status"
                  value="draft"
                  checked={status === 'draft'}
                  onChange={() => setStatus('draft')}
                  className="text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Saved Draft</p>
                  <p className="text-[11px] text-gray-400">Only you can view and edit this preview.</p>
                </div>
              </label>
            </div>

            {/* Core Category Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2.5 text-sm font-medium text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {PRESET_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Comma-separated Tags list */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                value={tagsString}
                onChange={(e) => setTagsString(e.target.value)}
                placeholder="React, CSS, WebDev, Design"
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <span className="text-[10px] text-gray-400 mt-1 block">Separate tags with standard commas.</span>
            </div>
          </div>

          {/* Featured Image Configuration */}
          <div className="rounded-2xl border border-gray-100 dark:border-gray-850 bg-white dark:bg-gray-900 p-5 space-y-4">
            <h4 className="font-sans font-bold text-sm text-gray-900 dark:text-white inline-flex items-center space-x-1.5">
              <ImageIcon className="h-4 w-4 text-indigo-500" />
              <span>Featured Cover Image</span>
            </h4>

            {featuredImage && (
              <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800">
                <img
                  src={featuredImage}
                  alt="Post Cover Thumbnail"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                Featured Cover Image URL
              </label>
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2 text-xs text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Quick Unsplash presets helper list */}
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-2">Unsplash Topic Presets</p>
              <div className="flex flex-col space-y-1">
                {SAMPLE_IMAGE_KEYWORDS.map(img => (
                  <button
                    key={img.label}
                    type="button"
                    onClick={() => setFeaturedImage(img.url)}
                    className="w-full text-left text-xs text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-cyan-400 font-medium py-1 transition-colors border-b border-dashed border-gray-100 dark:border-gray-800/40"
                  >
                    🚀 {img.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="space-y-2">
            <button
              onClick={onSave}
              disabled={isSubmitting || !title || !content}
              className="w-full inline-flex justify-center items-center space-x-2 py-3 px-4 rounded-xl bg-indigo-600 text-white dark:bg-cyan-500 dark:text-gray-950 font-bold hover:bg-indigo-700 dark:hover:bg-cyan-400 transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isSubmitting ? "Processing Request..." : saveButtonText}</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
