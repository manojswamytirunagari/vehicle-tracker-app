import React from "react";

export default function ControlPanel({
  isPlaying,
  onPlayPause,
  onReset,
  darkMode,
  toggleDarkMode,
  stats
}) {
  return (
    <div className="absolute top-4 right-4 z-[1000] p-4 bg-white/90 dark:bg-gray-800 shadow-xl rounded-xl w-72">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Vehicle Status</h2>

      <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
        <p>Latitude: <span className="font-mono text-blue-600">{stats.lat}</span></p>
        <p>Longitude: <span className="font-mono text-blue-600">{stats.lng}</span></p>
        <p>Speed: <span className="font-semibold">{stats.speed} km/h</span></p>
        <p>Distance: <span className="font-semibold">{stats.distance} km</span></p>
        <p>Elapsed: <span className="font-semibold">{stats.elapsed}s</span></p>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={onPlayPause}
          className={`flex-1 px-4 py-2 text-white rounded-lg font-bold ${
            isPlaying ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"
          }`}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-bold"
        >
          Reset
        </button>
      </div>

      <button
        onClick={toggleDarkMode}
        className="mt-3 w-full px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-bold"
      >
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>
    </div>
  );
}
