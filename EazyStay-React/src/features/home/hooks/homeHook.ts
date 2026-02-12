import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import type { AppDispatch, RootState } from "../../../store";

export const useContentSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useContentDispatch = () => useDispatch<AppDispatch>();