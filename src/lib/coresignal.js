export async function searchCandidates(keywords, page = 1) {
  // Return empty results
  return {
    candidates: [],
    page: 1,
    totalPages: 1,
    totalCount: 0
  };
}

export async function collectCandidate(employeeId) {
  // Return null since no candidate is being collected
  return null;
}
