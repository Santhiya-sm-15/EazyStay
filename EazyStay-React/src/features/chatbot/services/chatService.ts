import api from "../../../api"

export const askQuery = async (msg:string) => {
    const response = await api.get("/chat",{params:{message:msg},withCredentials:true});
    return response.data;
}

export const clearState = async () => {
    await api.get("/chat/clear",{withCredentials:true});
}