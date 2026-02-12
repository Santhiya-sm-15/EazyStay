import { useState } from "react"
import { login } from "../services/authService";
import bg_image from "../../../assets/bg_image.jpg"
import { useDispatch } from "react-redux";
import { fetchUser } from "../slices/authSlice";
import type { AppDispatch } from "../../../store";

function Login() {

    const dispatch = useDispatch<AppDispatch>();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    })

    async function loginSubmit(e: any) {
        e.preventDefault();
        try {
            const res = await login(formData);
            if(res) {
                dispatch(fetchUser());
                closeLogin();
            }
        }
        catch (error) {

        }
    }

    function handleChange(e: any) {
        setFormData({...formData,[e.target.id]:e.target.value})
    }

    function closeLogin() {
        document.getElementById("login-modal")?.classList.add("hidden");
    }

    function openSignup() {
        document.getElementById("login-modal")?.classList.remove("hidden");
        document.getElementById("signup-modal")?.classList.add("hidden");
    }

    function openForgetPassword() {
        document.getElementById("login-modal")?.classList.remove("hidden");
        document.getElementById("forget-modal")?.classList.add("hidden");
    }

    return (
        <>
        {/* Login Modal */}
        {<div id="login-modal" className="hidden fixed inset-0 bg-opacity-50 flex justify-center items-center z-50 overflow-auto">
            <div className="font-gabarito shadow-lg shadow-gray-600 w-full max-w-lg bg-[url('/assets/images/login.jpg')] bg-cover bg-center rounded-2xl p-12 sm:p-6 relative" style={{backgroundImage:`url(${bg_image})`}}>
                <div className="relative max-w-md mx-auto rounded-3xl bg-white sm:m-6 p-6 sm:p-7">
                    <button onClick={closeLogin} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
                    <h1 className="font-bold text-3xl text-center mb-8">Login</h1>
                    <form autoComplete="off" onSubmit={loginSubmit} className="m-4 space-y-4 sm:space-y-6">
                        {/* Email */}
                        <div className="grid grid-cols-2">
                            <label htmlFor="email" className="font-semibold row-span-2">Mail id</label>
                            <input type="text" id="email" value={formData.email} onChange={handleChange} className="w-40 sm:w-48 focus:outline-none border-2 border-amber-500 rounded-2xl px-2" autoComplete="off" />
                        </div>
                        {/* Password */}
                        <div className="grid grid-cols-2">
                            <label htmlFor="password" className="font-semibold row-span-3">Password</label>
                            <input type="password" id="password" value={formData.password} onChange={handleChange} className="w-40 sm:w-48 focus:outline-none border-2 border-amber-500 rounded-2xl px-2" autoComplete="off" />
                        </div>
                        <button type="submit" className="font-bold text-md p-2 sm:text-lg sm:px-4 bg-linear-to-r from-amber-300 to-amber-500 hover:bg-amber-500 rounded-3xl mx-auto block cursor-pointer">Login</button>
                    </form>
                    
                    <div onClick={openForgetPassword} className="m-2 text-center underline font-semibold cursor-pointer">Forget Password?</div>
                    <div className="text-center font-semibold m-2">Don't have an account? <span onClick={openSignup} className="underline text-blue-600 cursor-pointer">Signup</span></div>
                </div>
            </div>
        </div>}
        </>
    );
}

export default Login;