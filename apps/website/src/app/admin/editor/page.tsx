"use client";

export const dynamic = "force-dynamic";

import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Image, FileText, Globe, Key, ArrowLeft, Upload, CheckCircle, AlertTriangle } from "lucide-react";

export default function AdminEditorPage() {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Market Report");
  const [accessTier, setAccessTier] = useState("free");
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [published, setPublished] = useState(true);

  // File Upload states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Form submission states
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Convex mutations & queries
  const createArticle = useMutation(api.articles.createArticle);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  // Auto-generate slug from title
  const handleTitleChange = (val: string) => {
    setTitle(val);
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generatedSlug);
  };

  // Handle direct file upload to Convex Free Storage
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setImageFile(file);
    setUploading(true);
    setUploadSuccess(false);
    setErrorMsg("");

    try {
      // 1. Get secure one-time upload target URL from Convex
      const uploadTargetUrl = await generateUploadUrl();

      // 2. Post file directly to Convex storage bucket
      const uploadRes = await fetch(uploadTargetUrl, {
        method: "POST",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to post file data to Convex Cloud bucket.");
      }

      const { storageId } = await uploadRes.json();

      // 3. In Convex, we resolve public URLs dynamically:
      // Constructing public retrieval path or using the direct storage url helper
      const resolvedUrl = `https://colorful-raccoon-927.convex.cloud/api/storage/${storageId}`;
      setHeroImageUrl(resolvedUrl);
      setUploadSuccess(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Image upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !contentMarkdown) {
      setErrorMsg("Title and Content Markdown are required fields.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setSubmitSuccess(false);

    try {
      await createArticle({
        title,
        slug,
        subtitle: subtitle || undefined,
        heroImageUrl: heroImageUrl || undefined,
        contentMarkdown,
        category,
        accessTier,
        published,
      });

      setSubmitSuccess(true);
      // Reset form
      setTitle("");
      setSubtitle("");
      setSlug("");
      setContentMarkdown("");
      setHeroImageUrl("");
      setImageFile(null);
      setUploadSuccess(false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to publish newsletter: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-[#06070a] text-gray-100 min-h-screen pb-20">
      
      {/* ── ADMIN SUBNAV ── */}
      <div className="border-b border-zinc-900 bg-[#06070a]/90 backdrop-blur px-6 py-4 text-[10px] font-mono text-zinc-400">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="/" className="hover:text-white transition flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Return Dashboard
            </a>
            <span className="text-zinc-800">|</span>
            <span className="text-violet-400">ADMIN CONTROL PANEL: CRE DISPATCH CREATOR</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-ping"></span>
            <span className="text-zinc-500 uppercase tracking-widest text-[8px]">Real-Time Active Connection</span>
          </div>
        </div>
      </div>

      {/* ── FORM CONTAINER ── */}
      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-mono font-extrabold tracking-tight text-white uppercase">
            Create Newsletter Post
          </h1>
          <p className="text-[11px] font-mono text-zinc-500">
            Publish market summaries, zoning adjustments, and macroeconomic indicators visually. Updates sync instantly.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-950/40 border border-rose-900/60 rounded-xl text-rose-300 font-mono text-[10px] flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submitSuccess && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-900/60 rounded-xl text-emerald-300 font-mono text-[10px] flex items-center gap-2.5">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Success: Newsletter article published and pushed live to database.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid md:grid-cols-12 gap-8 font-mono text-[10px] items-start">
          
          {/* Main Editing Area (8 Cols) */}
          <div className="md:col-span-8 space-y-6">
            <div className="editorial-card p-6 space-y-5">
              
              {/* Title Input */}
              <div className="space-y-2">
                <label className="text-zinc-400 uppercase tracking-wider block">Article Title</label>
                <input 
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Mangalore Silicon Beach IT Park construction updates"
                  className="w-full bg-[#08090d] border border-zinc-900 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-violet-500 transition placeholder-zinc-800"
                />
              </div>

              {/* Subtitle Input */}
              <div className="space-y-2">
                <label className="text-zinc-400 uppercase tracking-wider block">Subtitle / Lead Sentence</label>
                <input 
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. State cabinet clears tax incentives for software exporters along NH-66 corridor"
                  className="w-full bg-[#08090d] border border-zinc-900 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-violet-500 transition placeholder-zinc-800"
                />
              </div>

              {/* Markdown Content Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-zinc-400 uppercase tracking-wider">Content Body (Markdown Format)</label>
                  <span className="text-[8px] text-zinc-600 uppercase">Supports embeds</span>
                </div>
                <textarea 
                  required
                  rows={14}
                  value={contentMarkdown}
                  onChange={(e) => setContentMarkdown(e.target.value)}
                  placeholder="Write your article in Markdown here... Use # for headings, ** for bold, and ![caption](url) for images."
                  className="w-full bg-[#08090d] border border-zinc-900 rounded-xl px-4 py-3.5 text-white font-mono text-xs focus:outline-none focus:border-violet-500 transition placeholder-zinc-800 leading-relaxed"
                />
              </div>

            </div>
          </div>

          {/* Sidebar Settings (4 Cols) */}
          <div className="md:col-span-4 space-y-6">
            <div className="editorial-card p-6 space-y-6">
              <h3 className="text-zinc-300 font-bold border-b border-zinc-900 pb-3 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-violet-400" /> Dispatch Settings
              </h3>

              {/* URL Slug */}
              <div className="space-y-2">
                <label className="text-zinc-400 uppercase tracking-wider block">URL Slug (Auto-generated)</label>
                <input 
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="url-slug-format"
                  className="w-full bg-[#0c0d12] border border-zinc-900 rounded-xl px-3.5 py-2.5 text-zinc-400 focus:outline-none focus:border-violet-500 transition text-[9px]"
                />
              </div>

              {/* Category Select */}
              <div className="space-y-2">
                <label className="text-zinc-400 uppercase tracking-wider block">Category Segment</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#08090d] border border-zinc-900 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-violet-500 transition"
                >
                  <option value="Market Report">Market Report</option>
                  <option value="REIT Update">REIT Update</option>
                  <option value="Infra Alert">Infra Alert</option>
                  <option value="City Focus">City Focus</option>
                </select>
              </div>

              {/* Access Tier Select */}
              <div className="space-y-2">
                <label className="text-zinc-400 uppercase tracking-wider block">Access Gate Tier</label>
                <select 
                  value={accessTier}
                  onChange={(e) => setAccessTier(e.target.value)}
                  className="w-full bg-[#08090d] border border-zinc-900 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-violet-500 transition"
                >
                  <option value="free">Free Tuesday Access</option>
                  <option value="paid">Premium Pro Member</option>
                </select>
              </div>

              {/* Free Image Uploader */}
              <div className="space-y-2.5">
                <label className="text-zinc-400 uppercase tracking-wider block">Banners &amp; Media Upload</label>
                
                <div className="relative border border-dashed border-zinc-800 hover:border-zinc-700 rounded-xl p-4 text-center cursor-pointer transition bg-[#08090d]">
                  <input 
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-2 text-zinc-500">
                    <Upload className="w-5 h-5 mx-auto text-zinc-600" />
                    <p className="text-[8px] leading-relaxed">
                      {imageFile ? imageFile.name : "DRAG IMAGE HERE OR BROWSE..."}
                    </p>
                  </div>
                </div>

                {uploading && (
                  <p className="text-[8px] text-violet-400 animate-pulse">Uploading file target to Convex Cloud...</p>
                )}

                {uploadSuccess && (
                  <div className="space-y-2 bg-[#0c0d12] p-2.5 border border-zinc-900 rounded-lg">
                    <span className="text-[8px] text-emerald-400 block font-bold">✓ UPLOAD SUCCESSFUL</span>
                    <img 
                      src={heroImageUrl} 
                      alt="Thumbnail preview" 
                      className="w-full h-24 object-cover rounded-md border border-zinc-800"
                    />
                    <input 
                      type="text" 
                      readOnly 
                      value={heroImageUrl}
                      className="w-full bg-[#07080b] text-[7px] p-1 border border-zinc-900 rounded text-zinc-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Publish Toggle */}
              <div className="flex items-center justify-between p-3 bg-[#08090d] border border-zinc-900 rounded-xl">
                <span className="text-zinc-400 uppercase tracking-wider">Status Parameters</span>
                <button 
                  type="button"
                  onClick={() => setPublished(!published)}
                  className={`px-3 py-1 rounded text-[8px] border transition ${published ? "bg-emerald-950/40 border-emerald-800 text-emerald-300" : "bg-zinc-950 border-zinc-800 text-zinc-500"}`}
                >
                  {published ? "[ PUBLISHED ]" : "[ DRAFT ]"}
                </button>
              </div>

              {/* Submit Dispatch */}
              <button 
                type="submit"
                disabled={submitting || uploading}
                className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-violet-800 text-white font-bold py-3.5 rounded-xl uppercase tracking-wider transition shadow-md shadow-violet-500/10 flex items-center justify-center gap-2"
              >
                {submitting ? "Pushing live..." : "Publish Dispatch"}
              </button>

            </div>
          </div>

        </form>
      </main>

    </div>
  );
}
