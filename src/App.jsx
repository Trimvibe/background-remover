import { useState, useRef } from "react";
import { removeBackground } from "@imgly/background-removal";

export default function BackgroundRemover() {
  const [originalImage, setOriginalImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please select a valid image file");
      return;
    }
    setError(null);
    setProcessedImage(null);
    setIsProcessing(true);

    const reader = new FileReader();

    reader.onload = (e) => {
      if (e.target && typeof e.target.result === "string") {
        setOriginalImage(e.target.result);
      }
    };
    reader.readAsDataURL(file);

    try {
      const blob = await removeBackground(file);
      const url = URL.createObjectURL(blob);
      setProcessedImage(url);
    } catch (err) {
      setError("Failed to process image. Please try another image.");
      console.error("Background removal error: ", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };
  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };
  const handleFileInputChange = (e) => {
    const file =
      e.target.files && e.target.files[0] ? e.target.files[0] : undefined;
    handleFileSelect(file);
  };

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement("a");
    link.href = processedImage;
    link.download = "background-removed.png";
    link.click();
  };
  const resetApp = () => {
    setOriginalImage(null);
    setProcessedImage(null);
    setIsProcessing(false);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-950 via-neutral-900 to-purple-950 flex flex-col items-center justify-center p-4 gap-12">
      <h1 className="text-7xl text-center bg-gradient-to-r text-purple-200 ">
        Background Remover
      </h1>
      <div
        className="w-full max-w-2xl bg-gradient-to-r
      from-fuchsia-900 to-indigo-950 backdrop-blur-md border
      border-fuchsia-500/30 rounded-3xl p-4 sm:p-6 shadow-2xl"
      >
        {!originalImage && (
          <div
            className="flex flex-col items-center justify-center h-96 mb-6 p-4 bg-gradient-to-b from-indigo-950/40 to-fuchsia-950/50 rounded-2xl opacity-80 hover:opacity-100 hover:shadow-fuchsia-700 shadow-2xl transition-all duration-500 text-center cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <div className="text-4xl sm:text-5xl mb-4">Photo</div>
            <div className="text-lg sm:text-xl text-fuchsia-200 mb-2">
              Drag & drop or click to upload an image
            </div>
            <div className="text-xs sm:text-base text-fuchsia-400">
              JPG, PNG, WEBP supported
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          </div>
        )}
        {error && <div className="text-center text-pink-400 mb-4">{error}</div>}

        {originalImage && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="flex flex-col  items-center">
              <div className="text-fuchsia-500 text-xl mb-2">Original</div>
              <div className="aspect-square w-full max-w-md border-2 border-fuchsia-600/50 rounded-2xl overflow-hidden flex items-center justify-center">
                {" "}
                <img
                  src={originalImage}
                  alt="Original"
                  className="object-contain w-full h-full"
                />
              </div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-fuchsia-500 text-xl mb-2">Processed</div>
              <div className="aspect-square w-full max-w-md border-2 border-fuchsia-600/50 rounded-2xl overflow-hidden flex items-center justify-center">
                {isProcessing ? (
                  <div className="text-fuchsia-200 animate-pulse">
                    Processing...
                  </div>
                ) : processedImage ? (
                  <img
                    src={processedImage}
                    alt="Processed"
                    className="object-contain w-full h-full"
                  />
                ) : null}
              </div>
            </div>
          </div>
        )}

        {processedImage && (
          <div className="flex justify-center gap-4">
            <button
              onClick={downloadImage}
              className="px-6 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-full font-semibold transition-colors"
            >
              Download
            </button>
            <button
              onClick={resetApp}
              className="px-6 py-2 bg-fuchsia-900/50 hover:bg-fuchsia-900/70 text-fuchsia-200 rounded-full font-semibold transition-colors border border-fuchsia-500/30"
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
