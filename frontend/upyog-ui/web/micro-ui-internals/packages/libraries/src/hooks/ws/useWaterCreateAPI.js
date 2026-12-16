import { WSService } from "../../services/elements/WS";
import { useMutation } from "@tanstack/react-query";

const useWaterCreateAPI = (businessService = "WATER") => {
    return useMutation((data) => WSService.create(data, businessService));
};

export default useWaterCreateAPI;