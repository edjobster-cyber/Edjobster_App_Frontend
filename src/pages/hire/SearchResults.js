import { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import GroupIcon from '@mui/icons-material/Group';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import SearchIcon from '@mui/icons-material/Search';
import Pagination from '@mui/material/Pagination';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { showToast } from '../../utils/toast';
import CandidateProfile from '../../components/LovableComponents/CandidateProfile';
import CandidateCard from '../../components/LovableComponents/CandidateCard';
import SearchContextPanel from '../../components/LovableComponents/SearchContextPanel';
import { useGetCoresignalCandidateListQuery, useGetCoresignalCandidateStatusQuery, useGetCoresignalSearchPromantGenerateQuery, usePostCoresignalCandidateDataMutation } from '../../redux/coresignalEmployer';

// Keywords extraction helper
const extractKeywordsFromPrompt = (prompt) => {
  // Simple keyword extraction - split by common separators and filter out short words
  return prompt
    .split(/[\s,;]+/)
    .map(word => word.trim().toLowerCase())
    .filter(word => word.length > 2);
};

const SearchResults = () => {
  const location = useLocation();
  const initialPrompt = location.state?.prompt || '';
  const JobId = location.state?.JobId || '';
  const isWriting = location.state?.isWriting || "";
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState(initialPrompt);
  const [keywords, setKeywords] = useState();
  const [isInitialLoad, setIsInitialLoad] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isLoadingProfile] = useState(false);
  const [shortlisted, setShortlisted] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [allCandidates, setAllCandidates] = useState([]);
  const [isLocalLoading, setIsLocalLoading] = useState(false);
  const [creditWarningOpen, setCreditWarningOpen] = useState(false);
  const isFetchingNextPage = isLocalLoading && page > 1;
  const isFetchingRef = useRef(false);  

  const handleCreditWarningClose = () => {
    setCreditWarningOpen(false);
  };

  const candidatesPerPage = 20;

  const [postCandidateData] = usePostCoresignalCandidateDataMutation();

  // Reset state on new search
  useEffect(() => {
    setPage(1);
    setAllCandidates([]);
    setHasMore(true);
    isFetchingRef.current = false;
  }, [prompt, keywords]);

  // First, fetch the generated prompt if JobId exists
  const { data: searchPromantData, isLoading: isPromptLoading } = useGetCoresignalSearchPromantGenerateQuery(JobId, {
    skip: !JobId || isWriting
  });

  // Set the prompt when searchPromantData is available
  useEffect(() => {
    if (searchPromantData?.generated_prompt?.promant) {
      setPrompt(searchPromantData.generated_prompt?.promant);
      const newKeywords = searchPromantData.generated_prompt?.keyword;
      setKeywords(newKeywords || []);
    }
  }, [searchPromantData]);


  // Then, fetch candidates using the generated prompt
  const {
    data: coresignalCandidateList,
    isLoading: isSearchLoading,
    isError,
    error: fetchError,
    refetch: refetchCandidates
  } = useGetCoresignalCandidateListQuery(
    {
      prompt: prompt.replace(/\s+/g, '+'),
      keyword: keywords ? JSON.stringify(keywords) : '',
      page
    },
    { skip: !prompt || isPromptLoading }
  );

  const {
    data: coresignalCandidateStatus,
    isLoading: isLoadingStatus,
    isError: isStatusError,
    error: statusError,
    refetch: coresignalCandidateStatusRefetch
  } = useGetCoresignalCandidateStatusQuery();

  // Handle new candidate data
  useEffect(() => {
    if (!coresignalCandidateList) return;

    const results = coresignalCandidateList.results || [];

    // No results → stop infinite scroll
    if (results.length === 0) {
      setHasMore(false);
    }

    setAllCandidates(prev => {
      const ids = new Set(prev.map(c => c.id));
      return [
        ...prev,
        ...results
          .map(transformCandidate)
          .filter(c => !ids.has(c.id))
      ];
    });

    // Release the fetch lock
    isFetchingRef.current = false;
    setIsLocalLoading(false);
  }, [coresignalCandidateList]);

  // Infinite scroll handler
  useEffect(() => {
    const container = document.querySelector('.candidates-container');
    if (!container) return;

    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;

      // Check if we've scrolled near the bottom (within 100px)
      if (
        scrollTop + clientHeight >= scrollHeight - 100 &&
        hasMore &&
        !isFetchingRef.current &&
        !isLocalLoading
      ) {
        isFetchingRef.current = true;
        setIsLocalLoading(true);
        setPage(prev => prev + 1);
      }
    };

    container.addEventListener('scroll', onScroll);
    return () => container.removeEventListener('scroll', onScroll);
  }, [hasMore, isLocalLoading]);



  useEffect(() => {
    setSearchPerformed(true);
  }, [prompt]);


  // Show error toast when candidate list fetch fails
  useEffect(() => {
    if (isError && fetchError) {
      console.log(fetchError);

      showToast(
        'error',
        fetchError?.data?.error || 'Failed to fetch candidates. Please try again later.'
      );
    }
  }, [isError, fetchError]);

  // Show error toast when candidate status fetch fails
  useEffect(() => {
    if (isStatusError && statusError) {
      showToast(
        'error',
        statusError?.data?.error || 'Failed to load candidate status. Please try again later.'
      );
    }
  }, [isStatusError, statusError]);


  // Transform candidate data to match the expected format in CandidateCard
  const transformCandidate = (candidate) => {
    // Handle both direct candidate data and nested coresignal_candidate.data
    const candidateData = candidate?.coresignal_candidate?.data || candidate;

    return {
      id: candidateData.id,
      name: candidateData.full_name || 'Unnamed Candidate',
      title: candidateData.headline || candidateData.active_experience_title || 'No Title',
      experience: candidateData?.active_experience_management_level || 0,
      location: candidateData.location_full || 'Location not specified',
      lastActive: 'recently',
      photo: candidateData.picture_url || '/static/mock-images/avatars/avatar_default.jpg',
      education: candidateData?.education || [],
      workHistory: candidateData.experience || [],
      companyName: candidateData?.company_name,
      skills: candidateData.inferred_skills || [],
      linkedinUrl: candidateData?.linkedin_url || '',
      resumeUrl: "https://example.com/resume",
      isViewed: candidateData?.isViewed || false,
      fitScore: "good" || 0,
      fitReason: "Reason for fit score" || '',
      isList: candidateData?.isList,
      // Add other required fields with defaults if needed
      ...(candidate.status && { status: candidate.status }), // Preserve status if it exists
    };
  };

  const candidatesToDisplay = (coresignalCandidateList?.results || []).map(transformCandidate);
  const visibleCandidates = candidatesToDisplay.filter((c) => !rejected.includes(c.id));
  const rejectedCandidates = candidates.filter((c) => rejected.includes(c.id));

  let displayedCandidates;
  if (activeTab === 'shortlisted') {
    displayedCandidates = (coresignalCandidateStatus || [])
      .filter((c) => c.status === "shortlisted")
      .map(transformCandidate);
  } else if (activeTab === 'rejected') {
    displayedCandidates = (coresignalCandidateStatus || [])
      .filter((c) => c.status === "rejected")
      .map(transformCandidate);
  } else {
    displayedCandidates = visibleCandidates;
  }

  const currentCandidates =
    (coresignalCandidateList?.results || []).map(transformCandidate);
  const totalCount = coresignalCandidateList?.page_size * 10 || 0;

  const pageCount = Math.ceil(totalCount / candidatesPerPage);

  // // Handler for loading more candidates
  // const handleLoadMore = useCallback(() => {
  //   if (!isFetchingRef.current && hasMore && !isLocalLoading) {
  //     isFetchingRef.current = true;
  //     setIsLocalLoading(true);
  //     setPage(prev => prev + 1);
  //   }
  // }, [hasMore, isLocalLoading]);

  // Handler functions
  const handleEditPrompt = (newPrompt) => {
    setPrompt(newPrompt);
    // Add any additional logic for handling prompt edit
  };

  const handleUpdateKeywords = (newKeywords) => {
    setKeywords(newKeywords);
    // Add any additional logic for handling keyword updates
  };

  const handleShortlist = async (candidateId) => {
    try {
      const status = shortlisted.includes(candidateId) ? 'remove_from_shortlist' : 'shortlisted';
      await postCandidateData({
        candidate_id: candidateId,
        status
      }).unwrap();

      setShortlisted(prev =>
        prev.includes(candidateId)
          ? prev.filter(id => id !== candidateId)
          : [...prev, candidateId]
      );
    } catch (error) {
      console.error('Error updating shortlist:', error);
      // Optionally show error to user
    }
    coresignalCandidateStatusRefetch();
  };

  const handleReject = async (candidateId) => {
    try {
      const status = rejected.includes(candidateId) ? 'remove_from_rejected' : 'rejected';
      await postCandidateData({
        candidate_id: candidateId,
        status
      }).unwrap();

      setRejected(prev =>
        prev.includes(candidateId)
          ? prev.filter(id => id !== candidateId)
          : [...prev, candidateId]
      );
    } catch (error) {
      console.error('Error updating rejected list:', error);
      // Optionally show error to user
    }
    coresignalCandidateStatusRefetch();
  };

  const handleSendInvite = () => {
    // Add logic for sending invite
    console.log('Sending invite to candidate');
  };

  const handleRevealContact = () => {
    // Add logic for revealing contact
    console.log('Revealing contact information');
  };

  return (
    <Box sx={{ height: '93vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* <Header sentInvites={sentInvites} repliesReceived={repliesReceived} /> */}

      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Column - Search Context (Independent Scroll) */}
        <Box
          component="aside"
          sx={{
            width: 320,
            borderRight: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            flexShrink: 0,
            display: { xs: 'none', lg: 'block' },
            overflowY: 'auto',
          }}
        >
          {
            isPromptLoading ? "Write Promant Plase wite" :
              <SearchContextPanel
                prompt={prompt}
                keywords={keywords}
                onEditPrompt={handleEditPrompt}
                onUpdateKeywords={handleUpdateKeywords}
                IsInitialLoad={setIsInitialLoad}
              />
          }
        </Box>

        {/* Middle Column - Candidate Listing */}
        <Box component="main" sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Tabs */}
          <Box
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              px: 2,
              py: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                onClick={() => setActiveTab('all')}
                variant={activeTab === 'all' ? 'contained' : 'text'}
                startIcon={<GroupIcon />}
                size="small"
              >
                All Results ({allCandidates?.length})
              </Button>
              <Button
                onClick={() => setActiveTab('shortlisted')}
                variant={activeTab === 'shortlisted' ? 'contained' : 'text'}
                startIcon={<PersonAddIcon />}
                size="small"
              >
                Shortlisted ({(coresignalCandidateStatus || []).filter((c) => c.status === "shortlisted").length})
              </Button>
              <Button
                onClick={() => setActiveTab('rejected')}
                variant={activeTab === 'rejected' ? 'contained' : 'text'}
                startIcon={<PersonOffIcon />}
                size="small"
                color={activeTab === 'rejected' ? 'error' : 'inherit'}
              >
                Rejected ({(coresignalCandidateStatus || []).filter((c) => c.status === "rejected").length})
              </Button>
              <Button
                onClick={() => navigate("/dashboard/viewed-profiles")}
                // variant={activeTab === 'rejected' ? 'contained' : 'text'}
                // startIcon={<PersonOffIcon />}
                size="small"
              // color={activeTab === 'rejected' ? 'error' : 'inherit'}
              // to={"/dashboard/viewed-profiles"}
              // startIcon={<Iconify icon="eva:plus-fill" />}
              >
                Viewed Profiles
              </Button>
            </Box>
          </Box>

          {/* Candidate List */}
          <Box
            // className="candidates-container" 
            sx={{
              height: '100%',
              overflowY: 'auto',
              p: 2,
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: 'transparent',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: 'text.disabled',
                borderRadius: '3px',
              },
            }}
          >
            {(() => {
              if (isSearchLoading) {
                return (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      py: 6,
                    }}
                  >
                    <CircularProgress sx={{ mb: 2 }} />
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                      Searching candidates...
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320, textAlign: 'center' }}>
                      We're searching across active and passive talent using AI.
                    </Typography>
                  </Box>
                );
              }

              if (displayedCandidates?.length === 0) {
                return (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      py: 6,
                    }}
                  >
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        bgcolor: 'rgba(0, 0, 0, 0.04)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                      }}
                    >
                      <SearchIcon sx={{ fontSize: 32, color: 'text.secondary' }} />
                    </Box>
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                      {(() => {
                        if (activeTab === 'shortlisted') return 'No shortlisted candidates';
                        if (activeTab === 'rejected') return 'No rejected candidates';
                        return 'No candidates found';
                      })()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320, textAlign: 'center' }}>
                      {(() => {
                        if (activeTab === 'shortlisted') return 'Start shortlisting candidates from the results to see them here.';
                        if (activeTab === 'rejected') return 'Rejected candidates will appear here.';
                        return 'Try adjusting your search keywords or prompt to find more candidates.';
                      })()}
                    </Typography>
                  </Box>
                );
              }
              // Handle loading and error states
              if (isSearchLoading) {
                return <div>Loading candidates...</div>;
              }

              if (isError) {
                return <div>Error loading candidates: {fetchError?.data?.message || 'Unknown error'}</div>;
              }

              return (
                <>
                  {(
                    activeTab === "shortlisted" || activeTab === "rejected"
                      ? displayedCandidates
                      : allCandidates
                  ).map(candidate => (
                    <CandidateCard
                      key={candidate.id}
                      candidate={candidate}
                      jobId={JobId}
                      isSelected={selectedCandidate?.id === candidate.id}
                      onSelect={(candidateId, fitScore, fitReason) => {
                        setSelectedCandidate({
                          ...candidate,
                          id: candidateId,
                          fitScore,
                          fitReason
                        });
                      }}
                      onShortlist={() => handleShortlist(candidate.id)}
                      onReject={() => handleReject(candidate.id)}
                      isShortlisted={(coresignalCandidateStatus || []).some(
                        c => c.status === "shortlisted" && c.candidate_id === candidate.id
                      )}
                    />
                  ))}

                  {hasMore && (
                    <Button
                      onClick={() => {
                        if (coresignalCandidateList?.cradite === 0) {
                          setCreditWarningOpen(true);
                          return;
                        }

                        if (!isFetchingRef.current && !isLocalLoading) {
                          isFetchingRef.current = true;
                          setIsLocalLoading(true);
                          setPage(prev => prev + 1);
                        }
                      }}
                      variant="outlined"
                      fullWidth
                      sx={{ mt: 2, mb: 2 }}
                      disabled={isLocalLoading}
                      startIcon={isLocalLoading ? <CircularProgress size={20} /> : null}
                    >
                      {isLocalLoading ? 'Loading...' : 'Load More'}
                    </Button>
                  )}

                  {/* {isLocalLoading && page > 1 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                      <CircularProgress size={28} />
                    </Box>
                  )} */}

                  {!hasMore && allCandidates.length > 0 && (
                    <Typography align="center" color="text.secondary" sx={{ py: 2, fontSize: '0.875rem' }}>
                      No more candidates to show
                    </Typography>
                  )}



                </>
              );
            })()}
          </Box>
        </Box>

        {/* Right Column - Candidate Profile (Independent Scroll) */}
        <Box
          component="aside"
          sx={{
            width: 384,
            borderLeft: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            flexShrink: 0,
            display: { xs: 'none', lg: 'block' },
            overflowY: 'auto',
          }}
        >
          {(() => {
            if (isLoadingProfile) {
              return (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    p: 3,
                  }}
                >
                  <CircularProgress sx={{ mb: 2 }} />
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                    Loading profile...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Fetching complete candidate details.
                  </Typography>
                </Box>
              );
            }

            // if (fullProfile) {
            //   return (
            //     <CandidateProfile
            //       candidate={fullProfile}
            //       onSendInvite={handleSendInvite}
            //       onRevealContact={handleRevealContact}
            //     />
            //   );
            // }

            if (selectedCandidate) {
              return (
                // <CandidateProfile
                //   candidateId={selectedCandidate.id}
                //   jobId ={JobId}
                //   isList ={selectedCandidate.isList}
                //   onSendInvite={handleSendInvite}
                //   onRevealContact={handleRevealContact}
                // />
                <CandidateProfile
                  candidateId={selectedCandidate.id}
                  jobId={JobId}
                  fitScore={selectedCandidate.fitScore}
                  fitReason={selectedCandidate.fitReason}
                  isList={selectedCandidate.isList}
                  onSendInvite={handleSendInvite}
                  onRevealContact={handleRevealContact}
                />

              );
            }

            return (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  p: 3,
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: 'rgba(0, 0, 0, 0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <GroupIcon sx={{ fontSize: 32, color: 'text.secondary' }} />
                </Box>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                  Select a candidate
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Click on a candidate to view their full profile and take action.
                </Typography>
              </Box>
            );
          })()}
        </Box>
      </Box>

      {/* Credit Warning Dialog */}
      <Dialog
        open={creditWarningOpen}
        onClose={handleCreditWarningClose}
        aria-labelledby="credit-warning-dialog-title"
        aria-describedby="credit-warning-dialog-description"
      >
        <DialogTitle id="credit-warning-dialog-title">Insufficient Credits</DialogTitle>
        <DialogContent>
          <DialogContentText id="credit-warning-dialog-description">
            You don't have enough credits to load more candidates. Please purchase additional credits to continue.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCreditWarningClose} color="primary">
            Close
          </Button>
          <Button
            onClick={() => {
              handleCreditWarningClose();
              // You can add navigation to the billing/credits page here if needed
              // navigate('/billing');
            }}
            color="primary"
            autoFocus
          >
            Buy Credits
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SearchResults;
