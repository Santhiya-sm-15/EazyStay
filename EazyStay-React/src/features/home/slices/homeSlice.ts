import { getAboutData, getCancellationPolicyData, getContactData, getFacilityData, getGalleryData, getHomeData, getTermsAndConditionsData, getTestimonialData, getWhatNearUsData } from "../services/homeService"
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const fetchData = createAsyncThunk(
    "content/all",
    async () =>{
        const [
            home,
            about,
            gallery,
            facility,
            whatNearUs,
            contact,
            termsAndConditions,
            cancellationPolicy,
            testimonial
        ] = await Promise.all([
            getHomeData(),
            getAboutData(),
            getGalleryData(),
            getFacilityData(),
            getWhatNearUsData(),
            getContactData(),
            getTermsAndConditionsData(),
            getCancellationPolicyData(),
            getTestimonialData()
        ]);

        return { home, about, gallery, facility, whatNearUs, contact, termsAndConditions, cancellationPolicy, testimonial };
    }
)

interface ContentState {
    home: any;
    about: any[];
    gallery: any[];
    facility: any[];
    whatNearUs: any[];
    contact: any;
    testimonial: any;
    termsAndConditions: any[];
    cancellationPolicy: any[];
    loading: boolean;
    error: string | null;
}

const initialState: ContentState = {
    home: null,
    about: [],
    gallery: [],
    facility: [],
    whatNearUs: [],
    contact: null,
    testimonial: [],
    termsAndConditions: [],
    cancellationPolicy: [],
    loading: false,
    error: null
};

export const contentSlice = createSlice({
    name: "content",
    initialState,
    reducers: {},
    extraReducers: (builder: any) => {
        builder
        .addCase(fetchData.pending, (state: any) => { state.loading = true; })
        .addCase(fetchData.fulfilled, (state: any, action: any) => {
            state.loading = false;
            state.home = action.payload.home;
            state.about = action.payload.about || [];
            state.gallery = action.payload.gallery || [];
            state.facility = action.payload.facility || [];
            state.whatNearUs = action.payload.whatNearUs || [];
            state.contact = action.payload.contact;
            state.testimonial = action.payload.testimonial;
            state.termsAndConditions = action.payload.termsAndConditions || [];
            state.cancellationPolicy = action.payload.cancellationPolicy || [];
        })
        .addCase(fetchData.rejected, (state: any) => {
            state.loading = false;
            state.error = "Fetching data failed";
        })
    }
});

export default contentSlice.reducer;