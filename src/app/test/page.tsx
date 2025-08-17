export default function TestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 to-blue-600 flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-6xl font-bold mb-4">🎉 YouthConnect</h1>
        <p className="text-xl mb-8">Modern Talent Discovery Platform</p>
        <div className="bg-white/20 backdrop-blur-lg rounded-xl p-8 max-w-md">
          <h2 className="text-2xl font-semibold mb-4">✅ App is Working!</h2>
          <p className="text-lg mb-4">The Next.js application is running successfully.</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-white/20 rounded-lg p-3">
              <strong>Frontend:</strong> Next.js 14+
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <strong>Styling:</strong> TailwindCSS
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <strong>Database:</strong> Supabase
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <strong>AI:</strong> Gemini
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}