import React, { useState } from 'react';
import { Shield, Upload, Link2, AlertTriangle, CheckCircle, XCircle, Loader, Info } from 'lucide-react';

export default function TabayyunGuard() {
  const [activeTab, setActiveTab] = useState('screenshot');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setResult(null);
    }
  };

  const analyzeContent = async () => {
    setAnalyzing(true);
    setResult(null);

    try {
      let contentToAnalyze = '';
      
      if (activeTab === 'screenshot' && imagePreview) {
        contentToAnalyze = `Analisis screenshot konten media sosial ini untuk memverifikasi kebenarannya berdasarkan prinsip tabayyun dalam Islam. 
        
Format respons HARUS dalam JSON murni tanpa markdown atau backticks:
{
  "credibilityScore": [angka 0-100],
  "riskLevel": "[rendah/sedang/tinggi]",
  "findings": ["temuan 1", "temuan 2", "temuan 3"],
  "syariahAnalysis": "analisis singkat berdasarkan Al-Quran dan Hadits",
  "recommendation": "rekomendasi tindakan",
  "dalil": "ayat atau hadits yang relevan"
}`;
      } else if (activeTab === 'link' && urlInput) {
        contentToAnalyze = `Analisis konten dari URL: ${urlInput}
        
Verifikasi berdasarkan prinsip tabayyun dalam Islam. Format respons HARUS dalam JSON murni tanpa markdown atau backticks:
{
  "credibilityScore": [angka 0-100],
  "riskLevel": "[rendah/sedang/tinggi]",
  "findings": ["temuan 1", "temuan 2", "temuan 3"],
  "syariahAnalysis": "analisis singkat berdasarkan Al-Quran dan Hadits",
  "recommendation": "rekomendasi tindakan",
  "dalil": "ayat atau hadits yang relevan"
}`;
      }

      const messages = [
        { role: "user", content: contentToAnalyze }
      ];

      if (activeTab === 'screenshot' && imagePreview) {
        messages[0].content = [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/jpeg",
              data: imagePreview.split(',')[1]
            }
          },
          {
            type: "text",
            text: contentToAnalyze
          }
        ];
      }

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: messages
        })
      });

      const data = await response.json();
      const textContent = data.content
        .filter(item => item.type === "text")
        .map(item => item.text)
        .join("\n");

      // Clean the response
      let cleanedText = textContent.trim();
      cleanedText = cleanedText.replace(/```json\n?/g, '');
      cleanedText = cleanedText.replace(/```\n?/g, '');
      cleanedText = cleanedText.trim();

      const analysisResult = JSON.parse(cleanedText);
      setResult(analysisResult);
    } catch (error) {
      console.error('Error:', error);
      setResult({
        credibilityScore: 0,
        riskLevel: "tinggi",
        findings: ["Terjadi kesalahan dalam analisis. Silakan coba lagi."],
        syariahAnalysis: "Tidak dapat menganalisis konten saat ini.",
        recommendation: "Silakan coba lagi atau periksa konten secara manual.",
        dalil: ""
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const getRiskColor = (level) => {
    switch(level?.toLowerCase()) {
      case 'rendah': return 'text-green-600 bg-green-50 border-green-200';
      case 'sedang': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'tinggi': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskIcon = (level) => {
    switch(level?.toLowerCase()) {
      case 'rendah': return <CheckCircle className="w-6 h-6" />;
      case 'sedang': return <AlertTriangle className="w-6 h-6" />;
      case 'tinggi': return <XCircle className="w-6 h-6" />;
      default: return <Info className="w-6 h-6" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-12 h-12 text-emerald-600" />
            <h1 className="text-4xl font-bold text-gray-800">TabayyunGuard</h1>
          </div>
          <p className="text-gray-600 text-lg">Verifikasi Konten dengan Prinsip Syariah & AI</p>
          <p className="text-sm text-gray-500 mt-2 italic">"وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ" - Al-Isra: 36</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('screenshot')}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-all ${
                activeTab === 'screenshot'
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Upload className="w-5 h-5" />
              Upload Screenshot
            </button>
            <button
              onClick={() => setActiveTab('link')}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-all ${
                activeTab === 'link'
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Link2 className="w-5 h-5" />
              Input Link
            </button>
          </div>

          {/* Content Area */}
          {activeTab === 'screenshot' ? (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-emerald-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="imageUpload"
                />
                <label htmlFor="imageUpload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">Klik untuk upload screenshot</p>
                  <p className="text-sm text-gray-400 mt-2">PNG, JPG, atau JPEG</p>
                </label>
              </div>

              {imagePreview && (
                <div className="mt-4">
                  <img src={imagePreview} alt="Preview" className="max-w-full h-auto rounded-lg border border-gray-200" />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Masukkan URL/Link Konten
                </label>
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/post/123"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={analyzeContent}
            disabled={analyzing || (!imagePreview && !urlInput)}
            className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {analyzing ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Menganalisis...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Verifikasi dengan Tabayyun
              </>
            )}
          </button>

          {/* Results */}
          {result && (
            <div className="mt-8 space-y-6">
              {/* Credibility Score */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Skor Kredibilitas</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-1000 ${
                          result.credibilityScore >= 70 ? 'bg-green-500' :
                          result.credibilityScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${result.credibilityScore}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-gray-800">{result.credibilityScore}%</span>
                </div>
              </div>

              {/* Risk Level */}
              <div className={`rounded-xl p-6 border-2 ${getRiskColor(result.riskLevel)}`}>
                <div className="flex items-center gap-3 mb-2">
                  {getRiskIcon(result.riskLevel)}
                  <h3 className="text-lg font-semibold">Tingkat Risiko: {result.riskLevel?.toUpperCase()}</h3>
                </div>
              </div>

              {/* Findings */}
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Temuan Analisis</h3>
                <ul className="space-y-2">
                  {result.findings?.map((finding, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-emerald-600 mt-1">•</span>
                      <span className="text-gray-700">{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Syariah Analysis */}
              <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Analisis Syariah</h3>
                <p className="text-gray-700 leading-relaxed mb-4">{result.syariahAnalysis}</p>
                {result.dalil && (
                  <div className="bg-white rounded-lg p-4 border-l-4 border-emerald-600">
                    <p className="text-sm text-gray-600 italic">{result.dalil}</p>
                  </div>
                )}
              </div>

              {/* Recommendation */}
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Rekomendasi</h3>
                <p className="text-gray-700 leading-relaxed">{result.recommendation}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>TabayyunGuard menggunakan AI untuk membantu verifikasi konten berdasarkan prinsip Islam.</p>
          <p className="mt-2">Selalu lakukan verifikasi tambahan dari sumber terpercaya.</p>
        </div>
      </div>
    </div>
  );
}