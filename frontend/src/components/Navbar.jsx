import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");

    navigate("/");
  };

  return (
    <nav className="bg-white shadow-md px-4 md:px-8 py-4">

      <div className="max-w-7xl mx-auto flex items-center justify-between">

        <h1 className="text-xl md:text-2xl font-bold text-blue-600">
          Collab Docs
        </h1>

        <button
          onClick={handleLogout}
          className="
            bg-red-500
            hover:bg-red-600
            text-white
            px-4
            py-2
            rounded-lg
            transition
          "
        >
          Logout
        </button>

      </div>

    </nav>
  );
}

export default Navbar;