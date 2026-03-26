"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError("");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
      setResult(null);
      setError("");
    }
  };

  const handleRemoveBg = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to process image");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setResult(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const downloadResult = () => {
    if (!result) return;
    const link = document.createElement("a");
    link.href = result;
    link.download = "removed-bg.png";
    link.click();
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          🖼️ Remove Background
        </h1>
        <p className="text-center text-gray-500 mb-6">AI-powered background removal</p>

        {!file ? (
          <div
            className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <div className="text-4xl mb-3">📁</div>
            <p className="text-gray-600">
              Drag & drop image here or <span className="text-indigo-500 font-medium">click to browse</span>
            </p>
            <p className="text-gray-400 text-sm mt-2">Supports JPG, PNG (max 10MB)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-500 mb-1">Original</p>
                <div className="bg-gray-100 rounded-lg p-2">
                  <img src={preview || ""} alt="Original" className="w-full h-40 object-contain rounded" />
                </div>
              </div>
              {result && (
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-1">Result</p>
                  <div className="bg-gray-100 rounded-lg p-2">
                    <img src={result || ""} alt="Result" className="w-full h-40 object-contain rounded" />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
            )}

            <div className="flex gap-2">
              {!result ? (
                <button
                  onClick={handleRemoveBg}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Remove Background"}
                </button>
              ) : (
                <button
                  onClick={downloadResult}
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600"
                >
                  Download
                </button>
              )}
              <button
                onClick={reset}
                className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}