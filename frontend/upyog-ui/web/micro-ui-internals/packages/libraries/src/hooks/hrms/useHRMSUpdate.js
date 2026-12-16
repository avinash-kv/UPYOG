import { useQuery, useMutation } from "@tanstack/react-query";
import HrmsService from "../../services/elements/HRMS";

export const useHRMSUpdate = (tenantId, config = {}) => {
  return useMutation((data) => HrmsService.update(data, tenantId));
};

export default useHRMSUpdate;
