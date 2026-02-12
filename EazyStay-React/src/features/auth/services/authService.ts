import api from "../../../api";

export const login = async (data: any) => {
    const formData = new FormData();
    formData.append("username",data.email);
    formData.append("password",data.password);
    const response = await api.post("/users/login",formData,{withCredentials:true})
    return response.data;
}

export const logout = async () => {
    const response = await api.put("/users/logout",{},{withCredentials:true});
    return response.data;
}

export const getProfile = async () => {
    const response = await api.get("/users/profile",{withCredentials:true});
    return response.data;
}