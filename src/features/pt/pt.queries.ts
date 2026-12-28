import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ptApi } from "./pt.api";

export function usePtPackagesQuery(enabled = true) {
  return useQuery({
    queryKey: ["pt", "packages"],
    queryFn: ({ signal }) => ptApi.listPackages(signal),
    enabled,
  });
}

export function useTrainersQuery(enabled = true) {
  return useQuery({
    queryKey: ["trainers"],
    queryFn: ({ signal }) => ptApi.listTrainers(signal),
    enabled,
  });
}

export function usePtEnrollmentsQuery(enabled = true) {
  return useQuery({
    queryKey: ["pt", "enrollments"],
    queryFn: ({ signal }) => ptApi.listEnrollments(signal),
    enabled,
  });
}

export function useCreatePtEnrollmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ptApi.createEnrollment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pt", "enrollments"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useAssignPtTrainerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ enrollmentId, trainerId }: { enrollmentId: string; trainerId: string }) =>
      ptApi.assignTrainer(enrollmentId, trainerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pt", "enrollments"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMemberWorkoutPlansQuery(memberId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["workout-plans", memberId],
    queryFn: ({ signal }) => ptApi.listWorkoutPlans(memberId!, signal),
    enabled: Boolean(memberId) && enabled,
  });
}

export function useMemberDietPlansQuery(memberId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["diet-plans", memberId],
    queryFn: ({ signal }) => ptApi.listDietPlans(memberId!, signal),
    enabled: Boolean(memberId) && enabled,
  });
}

export function useMemberProgressQuery(memberId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["progress", memberId],
    queryFn: ({ signal }) => ptApi.listProgress(memberId!, signal),
    enabled: Boolean(memberId) && enabled,
  });
}
