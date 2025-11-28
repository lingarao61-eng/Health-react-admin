export default function StatisticsChart() {
  return (
    <div
      className="
        rounded-3xl 
        p-10 
        shadow-xl 
        border 
        border-indigo-300 
        bg-gradient-to-br 
        from-indigo-50 
        via-purple-50 
        to-blue-100
        dark:from-gray-800 
        dark:via-gray-900 
        dark:to-black
      "
    >
      {/* HEADER */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-indigo-700 dark:text-indigo-400 drop-shadow-sm">
          IoT Health App
        </h1>

        {/* ADMIN / DOCTOR TAG */}
        <span
          className="
            inline-block 
            mt-2 
            px-4 
            py-1 
            text-sm 
            font-semibold 
            text-white 
            bg-gradient-to-r 
            from-red-500 
            to-purple-600 
            rounded-full 
            shadow-md
          "
        >
          For Admins / Doctors
        </span>

        <p className="mt-3 text-gray-700 dark:text-gray-400 text-sm">
          Smart Monitoring • Live Patient Metrics • Clinical Decision Insights
        </p>
      </div>

      {/* SLOGAN BOX */}
      <div
        className="
          mt-10 
          p-6 
          rounded-2xl 
          text-center 
          shadow-lg 
          border 
          border-indigo-200 
          bg-gradient-to-r 
          from-blue-50 
          to-purple-100 
          dark:from-gray-700 
          dark:to-gray-800
        "
      >
        <p className="text-lg font-semibold text-indigo-700 dark:text-indigo-300 italic">
          “Empowering clinicians with intelligent IoT-driven patient insights”
        </p>
      </div>
    </div>
  );
}
