  import { FiLogIn, FiUserPlus, FiCheckCircle, FiLayers, FiTrendingUp } from "react-icons/fi";
  import { useNavigate } from "react-router-dom";

  export default function Home() {
    const navigate = useNavigate();

    return (
      <div className="min-h-screen bg-white flex flex-col">

        {/* TOP NAV */}
        <header className="flex justify-between items-center px-10 py-5 bg-white shadow-sm">
          <h1 className="text-3xl font-bold text-blue-600">WinTrack</h1>
        </header>

        {/* HERO SECTION */}
        <section className="flex-1 relative px-10 py-10 overflow-hidden">

          {/* BACKGROUND SHAPES */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500 opacity-20 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-24 -right-24 w-[500px] h-[500px] bg-red-500 opacity-20 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 w-60 h-60 bg-blue-300 opacity-20 rounded-full blur-2xl"></div>
          </div>

          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight">
            Project Task Management System.
            </h2>

            <p className="text-lg text-gray-600 mt-4">
              A complete platform for creating projects, assigning tasks,
                tracking progress, managing users and monitoring productivity —
                built with React & .NET API.
            </p>

            {/* BUTTONS */}
            <div className="mt-5 flex justify-center gap-9">
              <button
                onClick={() => navigate("/login")}
                className="px-8 py-3 rounded-xl bg-blue-600 text-white font-semibold text-lg shadow-lg hover:bg-blue-700 transition flex items-center gap-2"
              >
                <FiLogIn /> Login
              </button>

              <button
                onClick={() => navigate("/register")}
                className="px-8 py-3 rounded-xl bg-red-600 text-white font-semibold text-lg shadow-lg hover:bg-red-700 transition flex items-center gap-2"
              >
                <FiUserPlus /> Sign Up
              </button>
            </div>
          </div>

        </section>

        {/* FEATURES SECTION */}
        <section className="px-10 py-2 bg-gradient-to-br from-blue-50 to-red-50 border-t">
          <h3 className="text-4xl font-bold text-center text-gray-900 mb-10">
            Why Choose Our Platform?
          </h3>

          <div className="grid md:grid-cols-3 gap-7 max-w-5xl mx-auto">
            
            <div className="p-8 bg-white rounded-2xl shadow-md hover:shadow-lg border transition">
              <FiLayers className="text-blue-600 text-4xl mb-2" />
              <h4 className="text-xl font-semibold mb-2">Smart Project Management</h4>
              <p className="text-gray-600">Organize projects with a clean, intuitive UI.</p>
            </div>

            <div className="p-8 bg-white rounded-2xl shadow-md hover:shadow-lg border transition">
              <FiCheckCircle className="text-red-600 text-4xl mb-2" />
              <h4 className="text-xl font-semibold mb-2">Powerful Task Controls</h4>
              <p className="text-gray-600">Track tasks, priorities, deadlines with precision.</p>
            </div>

            <div className="p-8 bg-white rounded-2xl shadow-md hover:shadow-lg border transition">
              <FiTrendingUp className="text-blue-600 text-4xl mb-2" />
              <h4 className="text-xl font-semibold mb-2">Analytics & Insights</h4>
              <p className="text-gray-600">Visual charts to monitor workflow productivity.</p>
            </div>

          </div>
        </section>

        {/* FOOTER */}
        <footer className="text-center py-6 text-gray-500 text-sm">
          © 2025 TaskMaster — Built for Productivity
        </footer>

      </div>
    );
  }
