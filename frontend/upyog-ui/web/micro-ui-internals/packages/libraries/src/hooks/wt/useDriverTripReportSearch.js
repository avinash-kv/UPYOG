import { useQuery, useQueryClient } from "@tanstack/react-query";

const useDriverTripReportSearch = ({ tenantId, filters, auth }, config = {}) => {
  const client = useQueryClient();

  const args = tenantId ? { tenantId, filters, auth } : { filters, auth };

  const { isLoading, error, data, isSuccess, refetch } = useQuery({ queryKey:
    ["driverTripReportSearch", tenantId, filters, auth, config], queryFn:
    () => Digit.WTService.driverTripReportSearch(args),

    ...config }

  );

  return {
    isLoading,
    error,
    data,
    isSuccess,
    refetch,
    revalidate: () => client.invalidateQueries(["driverTripReportSearch", tenantId, filters, auth])
  };
};

export default useDriverTripReportSearch;
