"use client";

import { useState } from "react";

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'Arabic' },
    { code: 'fr', name: 'French' },
    { code: 'es', name: 'Spanish' },
    { code: 'de', name: 'German' },
  ];

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setIsTranslating(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText,
          target: selectedLanguage,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTranslatedText(data.translatedText || inputText);
      } else {
        setTranslatedText("Translation failed. Please try again.");
      }
    } catch (error) {
      console.error("Translation error:", error);
      setTranslatedText("Translation failed. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleTranslate();
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-2xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Welcome to Alaa's Translation App
          </h1>
          <p className="text-gray-600 text-lg">Translate text instantly between multiple languages</p>
        </div>

        <div className="space-y-6">
          {/* Input Section */}
          <div>
            <label htmlFor="input-text" className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
              <span className="mr-2">📝</span> Text to Translate
            </label>
            <textarea
              id="input-text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter text to translate..."
              className="w-full h-32 p-4 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 hover:border-blue-300"
              disabled={isTranslating}
            />
          </div>

          {/* Language Selector */}
          <div>
            <label htmlFor="language-select" className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
              <span className="mr-2">🌍</span> Target Language
            </label>
            <select
              id="language-select"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full p-4 border-2 border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white transition-all duration-200 hover:border-purple-300"
              disabled={isTranslating}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Translate Button */}
          <button
            onClick={handleTranslate}
            disabled={!inputText.trim() || isTranslating}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            {isTranslating ? (
              <>
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="text-lg font-medium">Translating...</span>
              </>
            ) : (
              <>
                <span className="text-xl">🚀</span>
                <span className="text-lg font-medium">Translate</span>
              </>
            )}
          </button>

          {/* Output Section */}
          {translatedText && (
            <div className="mt-8">
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <span className="mr-2">✨</span> Translated Text
              </label>
              <div className="w-full p-4 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-lg min-h-32 shadow-inner">
                <p className="text-gray-800 text-lg leading-relaxed">{translatedText}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
