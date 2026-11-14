// E5: how image fields reach the upload of the open QRAIVY page. Provided by StudioPage while a QRAIVY page is
// open (lib/useQraivyStudio.js uploadImage); absent in the demo, where the fields keep their original behaviour.
import { createContext, useContext } from "react";

export const UploadContext = createContext(null);
export const useUploader = () => useContext(UploadContext);
