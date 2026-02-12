import api from "../../../api";

export const getHomeData = async () => {
    const response = await api.get("/content/home");
    return response.data;
}

export const getAboutData = async () => {
    const response = await api.get("/content/about");
    return response.data;
}

export const getGalleryData = async () => {
    const response = await api.get("/content/gallery");
    return response.data;
}

export const getFacilityData = async () => {
    const response = await api.get("/content/facility");
    return response.data;
}

export const getWhatNearUsData = async () => {
    const response = await api.get("/content/what-near-us");
    return response.data;
}

export const getTestimonialData = async () => {
    const response = await api.get("/feedback");
    return response.data;
}

export const getContactData = async () => {
    const response = await api.get("/content/contact");
    return response.data;
}

export const getTermsAndConditionsData = async () => {
    const response = await api.get("/content/terms-and-conditions");
    return response.data;
}

export const getCancellationPolicyData = async () => {
    const response = await api.get("/content/cancellation-policy");
    return response.data;
}

export const sendQueryToAdmin = async (data: any) => {
    const response = await api.post("/users/send-query",data,{withCredentials:true});
    return response.data;
}