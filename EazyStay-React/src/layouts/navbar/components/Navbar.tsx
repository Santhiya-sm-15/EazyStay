import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../store";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../../../features/auth/services/authService";
import { doLogout } from "../../../features/auth/slices/authSlice";

function Navbar() {

    const home = useSelector((state: RootState) => state.content.home);
    const user = useSelector((state: RootState) => state.auth.user);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [showDropDown, toggleDropdown] = useState(false);

    function toggleLogin() {
        document.getElementById("login-modal")?.classList.remove("hidden");
    }

    function routeToDashboard() {
        if(user?.role=="admin")
            navigate("/admin-dashboard")
        else    
            navigate("/user-dashboard")
    }

    function routeToProfile() {
        if(user?.role=="admin")
            navigate("/admin-profile")
        else    
            navigate("/user-profile")
    }

    async function handleLogout() {
        await logout();
        dispatch(doLogout())
        navigate("/");
    }
    
    return (
        <>
        {/* Navbar */}
        <div className="fixed top-0 h-20 z-50 w-full flex flex-row gap-4 bg-white shadow-xl justify-between items-center p-2 transition-all duration-1000">
            <div className="flex flex-row gap-2 p-4 items-center">
                <div className="w-12 h-12 rounded-full border-2 border-amber-500 bg-cover bg-center" style={{backgroundImage:`url(${home?.logo_image_url})`}}></div>
                <div className="font-berkshire font-bold text-2xl">{home?.title}</div>
            </div>
            <button className="md:hidden text-2xl font-bold cursor-pointer hover:scale-105">&#9776;</button>
            <div className="md:flex-row md:gap-2 lg:gap-4 items-center hidden md:flex">
                <div className="font-semibold">
                    <a className="flex items-center gap-2 rounded-lg transition-all duration-200 text-gray-700 hover:text-amber-600 cursor-pointer">
                        <i className="fas fa-home"></i>
                        <span className="font-medium">Home</span>
                    </a>
                </div>
                <div className="font-semibold">
                    <a className="flex items-center gap-2 rounded-lg transition-all duration-200 text-gray-700 hover:text-amber-600 cursor-pointer">
                        <i className="fas fa-bed"></i>
                        <span className="font-medium">View Rooms</span>
                    </a>
                </div>
                { !user && <button onClick={toggleLogin} className="font-semibold p-2 bg-linear-to-r from-amber-300 to-amber-500 rounded-2xl hover:scale-105 cursor-pointer">Login/Signup</button> }
                { user && <div className="relative group">
                    <button onClick={() => toggleDropdown(!showDropDown)} className="flex items-center gap-2 bg-linear-to-r from-amber-300 to-amber-500 p-1 rounded-2xl cursor-pointer transition-all duration-300 shadow-lg hover:scale-105">
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                            <i className="fas fa-user text-sm"></i>
                        </div>  
                        <span className="font-semibold">{user?.name}</span>
                        <i className="fas fa-chevron-down text-xs transition-transform duration-200" id="nav-dropdown-arrow"></i>
                    </button>
                    {showDropDown && <div className="absolute right-0 bg-white shadow-xl mt-2 rounded-xl p-2 z-50 w-48 border border-gray-200 animate-slide-down">
                        <a className="flex items-center gap-3 hover:bg-linear-to-r from-amber-100 to-amber-200 p-3 rounded-lg transition-all duration-200 text-gray-700 cursor-pointer">
                            <i className="fas fa-user-circle text-amber-500"></i>
                            <span onClick={routeToProfile} className="font-medium">My Profile</span>
                        </a>
                        <a className="flex items-center gap-3 hover:bg-linear-to-r from-amber-100 to-amber-200 p-3 rounded-lg transition-all duration-200 text-gray-700 cursor-pointer">
                            <i className="fas fa-calendar-check text-amber-500"></i>
                            <span onClick={routeToDashboard} className="font-medium cursor-pointer">Dashboard</span>
                        </a>
                        <div className="border-t border-gray-200 my-2"></div>
                        <button className="w-full flex items-center gap-3 cursor-pointer hover:bg-linear-to-r from-red-50 to-red-100 p-3 rounded-lg transition-all duration-200 text-gray-700 hover:text-red-600">
                        <i className="fas fa-sign-out-alt text-red-500"></i>
                            <span onClick={handleLogout} className="font-medium">Logout</span>
                        </button>
                    </div>}
                </div>}
            </div>
        </div>
        </>
    );
}

export default Navbar;