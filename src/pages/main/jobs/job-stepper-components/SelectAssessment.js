import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Paper,
  Button,
  Typography,
  TextField as MUITextField,
  TextField,
  Select as MUISelect,
  MenuItem,
  FormControl,
  Tabs,
  Tab,
  RadioGroup,
  Radio,
  Checkbox,
  FormControlLabel,
  Stack,
  Chip,
  Menu,
  ListItemText,
  ListItem,
  DialogTitle,
  Dialog,
  DialogContent,
  InputLabel,
  DialogActions,
  Tooltip,
  LinearProgress,
  useMediaQuery,
  InputAdornment,
  Divider,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { keyframes } from '@mui/system';
import { Add, ChevronRight, Close, InfoOutlined, InfoRounded } from '@mui/icons-material';
import DragIndicator from '@mui/icons-material/DragIndicator';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Iconify from '../../../../components/Iconify';
// import Box from '@mui/material/Box';

// MUI keyframes-based pulse/wiggle animation to replace framer-motion

import { useGenerateAssessmentQuestionsMutation } from '../../../../redux/services/ai/AIService';
import { setAssessmentQuestions, jobAction } from '../../../../redux/job/JobReducer';
import { useGetAssesmentQuery, useAddAssesmentMutation, useUpdateAssesmentMutation } from '../../../../redux/services/main/AssesmentService';
import { useAddAssesmentCategoryMutation, useGetAssesmentCategoryQuery } from '../../../../redux/services/main/AssesmentCatagoriesservice';
import { useGetWebformQuery } from '../../../../redux/services/settings/WebformService';
import { showToast } from '../../../../utils/toast';
import { PreviewQuestion, QuestionCard } from '../../assessments/QuestionComponents';
import CandidateSettingModal from '../../../settings/candidate-settings/CandidateSettingsModal';
import CustomTooltip from '../../../../components/CustomTooltip';
import { useGetCreditSubFeatureQuery } from '../../../../redux/services/settings/CreditsService';
import { useCreditHistoryQuery } from '../../../../redux/services/settings/BillingService';
import InsufficientCreditsModal from '../../../../components/common/InsufficientCreditsModal';

const SelectAssessment = React.forwardRef(({ jobData, editJobType, onWeightageVisibilityChange, onWeightagePercentChange }, ref) => {
  // API integration for assessment questions
  const dispatch = useDispatch();
  const theme = useTheme();
  const isDownLg = useMediaQuery(theme.breakpoints.down('lg'));
  const isDownMd = useMediaQuery(theme.breakpoints.down('md'));
  const jobRoot = useSelector((state) => state.job.job);
  const { data: assesmentApiData, isLoading: isAssessmentsLoading, refetch: refetchAssessments } = useGetAssesmentQuery();
  const { data: assesmentCategoriesData, isLoading: isAssessmentCategoriesLoading, refetch: refetchAssessmentCategories } = useGetAssesmentCategoryQuery();
  const { data: webformsData, isLoading: isWebformsLoading } = useGetWebformQuery();
  const [assessmentData, setAssessmentData] = useState(null);
  const [generateQuestions, { isLoading, isError, data, error }] = useGenerateAssessmentQuestionsMutation();
  const { data: creditsData, refetch: refetchCreditsData, error: creditsError, isLoading: creditCheckLoading, isFetching: creditCheckFetching } = useGetCreditSubFeatureQuery({ featureCode: 'AI_CREDITS', subFeatureCode: 'Generate_Assessment_Questionaire' });
  const { data: creditHistory } = useCreditHistoryQuery();
  const availableCredits = creditHistory?.available_credit || 0;
  const [openCreditModal, setOpenCreditModal] = useState(false);

  useEffect(() => {
    refetchCreditsData();
  }, [openCreditModal]);

  // Show error toast when there's an error with generateQuestions
  useEffect(() => {
    if (isError && error) {
      const errorMessage = error?.data?.message || 'Failed to generate assessment questions. Please try again.';
      showToast('error', errorMessage);
    }
  }, [isError, error]);
  const [progress, setProgress] = useState(10);
  const [activeTab, setActiveTab] = useState(() => (jobRoot?.assessment ? 'existing' : 'ai')); // 'ai' | 'existing'
  const [saveDialogOpen, setSaveDialogOpen] = React.useState(false);
  const [newAssessmentName, setNewAssessmentName] = React.useState('');
  const [addCategoryDialogOpen, setAddCategoryDialogOpen] = React.useState(false);
  const [newCategoryName, setNewCategoryName] = React.useState('');
  const [addCategoryModalOpen, setAddCategoryModalOpen] = useState(false);
  const [addValue, setAddValue] = useState({ name: '' });
  const [btnLoader, setBtnLoader] = useState(false);
  const [addAssessmentCategories, AddAssessmentCategoriesInfo] = useAddAssesmentCategoryMutation();
  const hasGeneratedRef = useRef(false);

  const addCategoryChangeHandler = (e) => {
    setAddValue({ [e.target.name]: e.target.value });
  };

  const addCategoryClickHandler = async () => {
    setBtnLoader(true);
    try {
      // Add your API call to save the category here
      // Example: await addAssessmentCategory(addValue);
      // Reset form and close modal on success
      const response = await addAssessmentCategories(addValue);
      if (response.error) {
        showToast('error', response.error.data.message);
      } else {
        showToast('success', response.data.message);
      }
      setAddValue({ name: '' });
      setAddCategoryModalOpen(false);
      refetchAssessmentCategories();
    } catch (error) {
      console.error('Error adding category:', error);
    } finally {
      setBtnLoader(false);
    }
  };
  const [addAssesment, addAssesmentInfo] = useAddAssesmentMutation();
  const [updateAssesment, updateAssesmentInfo] = useUpdateAssesmentMutation();
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedWebformId, setSelectedWebformId] = useState(() => jobRoot?.webform || '');
  const [autoAdjustConfirmOpen, setAutoAdjustConfirmOpen] = useState(false);
  const [justAutoAdjusted, setJustAutoAdjusted] = useState(false);
  const [weightageWarningOpen, setWeightageWarningOpen] = React.useState(false);
  const normalizeAssessments = React.useCallback(() => {
    const data = assesmentApiData;
    let apiList = [];
    if (Array.isArray(data?.data)) {
      apiList = data.data;
    } else if (Array.isArray(data)) {
      apiList = data;
    }
    return apiList.length > 0 ? apiList : [];
  }, [assesmentApiData]);

  useEffect(() => {
    if (creditCheckLoading || creditCheckFetching) return; // Wait until credit check API finishes loading/fetching

    // Skip AI generation if an assessment id already exists (e.g., coming from Draft)
    if (!jobRoot?.assessment && jobData && jobData.dynamic_job_data && !hasGeneratedRef.current) {
      // Check if user has enough credits before generating
      const isAvailable = creditsData?.data?.is_available ?? creditsData?.is_available ?? creditsError?.data?.is_available;
      if (isAvailable === false || creditsError?.status === 402) {
        setOpenCreditModal(true);
        hasGeneratedRef.current = true; // Prevent multiple modals or API calls
        return;
      }

      hasGeneratedRef.current = true; // Mark as generated to avoid duplicate calls
      // Clear any stale questions before kicking off generation to avoid showing old data
      setAssessmentData(null);
      const dyn = jobData.dynamic_job_data['Create Job'];
      const description = jobData.dynamic_job_data['Description Information'].description;
      const payload = {
        job_title: dyn.title || '',
        department: dyn.department?.name || '',
        educations: dyn.educations || '',
        exp_min: dyn.exp_min || '',
        exp_max: dyn.exp_max || '',
        salary_min: dyn.salary_min || '',
        salary_max: dyn.salary_max || '',
        skills: dyn.speciality || [],
        description: description || '',
        custom_prompt: dyn.custom_prompt || '',
        currency: dyn.currency || '',
      };

      generateQuestions(payload);
    }
  }, [jobData, jobRoot?.assessment, generateQuestions, creditCheckLoading, creditCheckFetching, creditsData, creditsError]);

  // Fake incremental progress while loading
  useEffect(() => {
    if (isLoading) {
      setProgress((prev) => (prev < 10 ? 10 : prev));
      const t = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) return prev; // hold under 100 until success
          const next = prev + Math.random() * 7;
          return next > 95 ? 95 : next;
        });
      }, 400);
      return () => clearInterval(t);
    }
    if (data && data.success) {
      // smooth finish to 100
      const complete = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            clearInterval(complete);
            return 100;
          }
          return p + 10;
        });
      }, 60);
      return () => clearInterval(complete);
    }
    setProgress(0);
    return undefined;
  }, [isLoading, data]);

  useEffect(() => {
    if (data && data.success) {
      // dispatch(setAssessmentQuestions(data));
      setAssessmentData(data);
    }
  }, [data, dispatch]);

  // Prefer Redux assessment if present; else component state
  const questionsData = assessmentData;

  const [questions, setQuestions] = useState([]);
  const weightageVisibilityRef = useRef(null);
  const questionRefs = React.useRef({});
  const getQuestionRef = React.useCallback((id) => {
    if (!questionRefs.current[id]) {
      questionRefs.current[id] = React.createRef();
    }
    return questionRefs.current[id];
  }, []);
  const [lastAddedQuestionId, setLastAddedQuestionId] = useState(null);

  // Note: We no longer normalize or auto-adjust weights; users adjust to 100% manually

  // Helper: persist current questions into Redux assessment
  const updateReduxAssessment = React.useCallback((nextQuestions) => {
    const base = assessmentData || { success: true, data: { questions: [] } };
    const payload = {
      ...base,
      data: {
        ...(base?.data || {}),
        questions: nextQuestions,
      },
    };
    // dispatch(setAssessmentQuestions(payload));
    setAssessmentData(payload)

  }, [dispatch, assessmentData]);

  // Validation helpers – mirror CreateAssessment rules
  const validateQuestionsArray = React.useCallback((qs) => {
    if (!Array.isArray(qs) || qs.length === 0) {
      showToast('error', 'Please add at least one question!');
      return false;
    }
    const hasInvalid = qs.some((question) => {
      if (!question?.question || String(question.question).trim() === '') {
        showToast('error', 'Please fill out all the questions');
        return true;
      }
      if (question.type !== 'OPEN_ENDED') {
        const options = Array.isArray(question.options) ? question.options : [];
        if (options.length < 2) {
          showToast('error', 'Each choice question must have at least two options.');
          return true;
        }
        if (options.some((o) => !o || typeof o.text !== 'string' || o.text.trim() === '')) {
          showToast('error', 'Please fill out all the options');
          return true;
        }
        if (options.some((o) => !Number.isFinite(Number(o.points)) || Number(o.points) < 0 || Number(o.points) > 10)) {
          showToast('error', 'Points must be numbers between 0 and 10.');
          return true;
        }
      }
      return false;
    });
    return !hasInvalid;
  }, []);

  // Moved below selectedQuestions initialization to avoid TDZ

  // Update questions when selected data source changes
  useEffect(() => {
    const source = assessmentData;
    const qs = source?.data?.questions || [];
    const prepared = qs.map((q) => {
      const next = { ...q };
      if (next && (next.type === 'MULTIPLE_CHOICE_SINGLE' || next.type === 'MULTIPLE_CHOICE_MULTI')) {
        const base = Array.isArray(next.options) ? [...next.options] : [];
        while (base.length < 2) {
          base.push({ text: '', points: 0 });
        }
        next.options = base;
      }
      return next;
    });
    setQuestions(prepared);
    setSelectedQuestions(prepared.reduce((acc, q) => {
      acc[q.id] = true;
      return acc;
    }, {}));
  }, [assessmentData]);
  const [previewAnswers, setPreviewAnswers] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [submenuAnchorEl, setSubmenuAnchorEl] = useState(null);
  const addMenuOpen = Boolean(anchorEl);
  const typeMenuOpen = Boolean(submenuAnchorEl);
  const [selectedQuestions, setSelectedQuestions] = useState(() => {
    const qs = questionsData?.data?.questions || [];
    return qs.reduce((acc, q) => {
      acc[q.id] = true; // Default to selected
      return acc;
    }, {});
  });
  const [assessOpen, setAssessOpen] = useState(false);
  const [selectedAssessmentQuestionIds, setSelectedAssessmentQuestionIds] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [selectedExistingAssessmentId, setSelectedExistingAssessmentId] = useState(() => jobRoot?.assessment || '');

  // If Draft provided assessment, show its questions in AI tab and keep Existing dropdown prefilled
  useEffect(() => {
    if (jobRoot?.assessment) {
      if (typeof refetchAssessments === 'function') {
        refetchAssessments();
      }
      setSelectedExistingAssessmentId(jobRoot.assessment);
      setActiveTab('ai');
    }
  }, [jobRoot?.assessment, refetchAssessments]);

  // Refetch assessments when dialogs toggle or assessment context changes
  useEffect(() => {
    try {
      if (refetchAssessments) {
        refetchAssessments();
      }
    } catch (e) {
      // ignore
    }
  }, [assessOpen, saveDialogOpen, selectedExistingAssessmentId, jobRoot?.assessment, refetchAssessments]);

  // Now that selectedQuestions is initialized above, define validator using it
  const validateSelectedQuestions = React.useCallback(() => {
    const selected = (questions || []).filter((q) => !!selectedQuestions[q.id]);
    return validateQuestionsArray(selected);
  }, [questions, selectedQuestions, validateQuestionsArray]);

  // Drag and drop state for reordering questions
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const handleDragStart = (id) => (e) => {
    setDraggingId(id);
    try { e.dataTransfer.effectAllowed = 'move'; } catch (err) { /* ignore unavailable dataTransfer in some environments */ }
  };

  const handleDragOver = (id) => (e) => {
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (err) { /* ignore unavailable dataTransfer in some environments */ }
    if (dragOverId !== id) setDragOverId(id);
  };

  const reorderQuestions = (sourceId, targetId, placeAtEnd = false) => {
    setQuestions((prev) => {
      const sourceIndex = prev.findIndex((q) => q.id === sourceId);
      const targetIndex = placeAtEnd ? prev.length : prev.findIndex((q) => q.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      const insertAt = placeAtEnd ? next.length : targetIndex;
      next.splice(insertAt, 0, moved);
      // updateReduxAssessment(next);
      return next;
    });
  };

  const handleDrop = (id) => (e) => {
    e.preventDefault();
    if (draggingId != null && draggingId !== id) {
      reorderQuestions(draggingId, id, false);
    }
    setDraggingId(null);
    setDragOverId(null);
  };

  const handleDropAtEnd = (e) => {
    e.preventDefault();
    if (draggingId != null) {
      reorderQuestions(draggingId, null, true);
    }
    setDraggingId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverId(null);
  };


  const handlePreviewChange = (id, value) => {
    setPreviewAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleChangeQuestion = (id, text) => {
    setQuestions(prev =>
      prev.map(q =>
        q.id === id ? { ...q, question: text } : q
      )
    );
  };


  const handleChangeOption = (id, idx, text) => {
    setQuestions(prev =>
      prev.map(q => {
        if (q.id !== id) return q;
        return {
          ...q,
          options: q.options.map((o, i) =>
            i === idx ? { ...o, text } : o
          )
        };
      })
    );
  };


  const handleAddOption = (id) => {
    setQuestions(prev =>
      prev.map(q =>
        q.id === id
          ? { ...q, options: [...q.options, { text: "", points: 0 }] }
          : q
      )
    );
  };


  const handleRemoveOption = (id, idx) => {
    setQuestions(prev =>
      prev.map(q => {
        if (q.id !== id) return q;
        if (q.options.length <= 2) return q; // min 2
        return {
          ...q,
          options: q.options.filter((_, i) => i !== idx)
        };
      })
    );
  };


  // Redistribute weights when adding a new weighted, non-must-have question.
  // Strategy: set new question to targetPercent (default 10). Reduce existing weighted
  // questions from largest to smallest until total equals 100. Do not modify must_have.
  const redistributeWeightsForNewQuestion = (list, newId, targetPercent = 10) => {
    // No redistribution; preserve user control. Ensure numeric weight field exists.
    const next = list.map((q) => ({ ...q, scoring_config: { ...(q.scoring_config || {}) } }));
    const idx = next.findIndex((q) => q.id === newId);
    if (idx !== -1 && next[idx].scoring_config?.type === 'weighted') {
      next[idx].scoring_config.weightage = Number(next[idx].scoring_config.weightage ?? 0);
    }
    return next;
  };

  const handleChangeOptionPoints = (id, idx, points) => {
    setQuestions(prev =>
      prev.map(q => {
        if (q.id !== id) return q;

        return {
          ...q,
          options: q.options.map((o, i) =>
            i === idx ? { ...o, points } : o
          )
        };
      })
    );
  };

  // const handleChangeWeightage = (id, value) => {
  //   setQuestions((prev) => {
  //     const updated = prev.map((q) => {
  //       if (q.id !== id) return q;
  //       // If user selects "Must Have", mark question as must_have and clear percent
  //       if (value === 'must_have') {
  //         return {
  //           ...q,
  //           scoring_config: {
  //             ...q.scoring_config,
  //             type: 'must_have',
  //             weightage: 0,
  //           },
  //         };
  //       }
  //       // Otherwise it's a weighted percentage
  //       return {
  //         ...q,
  //         scoring_config: {
  //           ...q.scoring_config,
  //           type: 'weighted',
  //           weightage: Number(value),
  //         },
  //       };
  //     });
  //     updateReduxAssessment(updated);
  //     // Warn if total exceeds 100 after change (count non-must-have types)
  //     const total = updated.reduce((sum, q) => {
  //       const t = q.scoring_config?.type;
  //       if (t && t !== 'must_have') {
  //         return sum + Number(q.scoring_config?.weightage || 0);
  //       }
  //       return sum;
  //     }, 0);
  //     if (total > 100) {
  //       showToast('warning', `Total weightage is ${Number(total).toFixed(0)}%. It should be 100%.`);
  //     }
  //     return updated;
  //   });
  // };
  const handleChangeWeightage = (id, value) => {
    setQuestions(prev => {
      const updated = prev.map(q => {
        if (q.id !== id) return q;

        // If it's a must_have, set weightage to 0
        if (value === "must_have") {
          return {
            ...q,
            scoring_config: {
              ...(q.scoring_config || {}),
              type: "must_have",
              weightage: 0
            }
          };
        }

        // For weighted questions, ensure value is between 0 and 100
        const weightage = Math.max(0, Math.min(Number(value), 100));

        return {
          ...q,
          scoring_config: {
            ...(q.scoring_config || {}),
            type: "weighted",
            weightage
          }
        };
      });

      // Check if total weightage exceeds 100
      const totalWeightage = updated.reduce((sum, q) => {
        const config = q.scoring_config || {};
        return config.type === 'weighted' ? sum + (Number(config.weightage) || 0) : sum;
      }, 0);

      if (totalWeightage > 100) {
        showToast('warning', `Total weightage is ${totalWeightage}%. It should not exceed 100%.`);
      }

      return updated;
    });
  };


  const handleAutoAdjustWeights = () => {
    try {
      const selectedList = (questions || []).filter((q) => !!selectedQuestions[q.id]);
      const adjustable = selectedList.filter((q) => (q?.scoring_config?.type !== 'must_have'));
      const count = adjustable.length;
      if (count <= 0) {
        showToast('error', 'No adjustable questions found');
        return;
      }
      const base = Math.floor(100 / count);
      let remainder = 100 - base * count;
      const next = (questions || []).map((q) => {
        if (!selectedQuestions[q.id] || q?.scoring_config?.type === 'must_have') {
          return q;
        }
        const add = remainder > 0 ? 1 : 0;
        if (remainder > 0) remainder -= 1;
        return {
          ...q,
          scoring_config: {
            ...(q.scoring_config || {}),
            type: 'weighted',
            weightage: Number(base + add),
          },
        };
      });
      setQuestions(next);
      setWeightageWarningOpen(false);
      setJustAutoAdjusted(true);
      // No dialog opens here
    } catch (err) {
      const msg = err?.data?.msg || 'Failed to auto-adjust weights';
      showToast('error', msg);
    }
  };

  const handleDeleteQuestion = (id) => {
    setQuestions(prev => prev.filter(q => q.id !== id));

    setSelectedQuestions(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleOpenAdd = (e) => setAnchorEl(e.currentTarget);
  const handleCloseAdd = () => setAnchorEl(null);
  const handleOpenTypeMenu = (e) => setSubmenuAnchorEl(e.currentTarget);
  const handleCloseTypeMenu = () => setSubmenuAnchorEl(null);
  // const handleToggleSelect = (id) => {
  //   setSelectedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  // }
  const handleToggleSelect = useCallback((id) => {
    setSelectedQuestions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  }, []);


  // const handleToggleMustHave = (id) => {
  //   setQuestions((prev) => {
  //     const updated = prev.map((q) => {
  //       if (q.id === id) {
  //         const currentType = q.scoring_config?.type;
  //         const newType = currentType === 'must_have' ? 'weighted' : 'must_have';
  //         return {
  //           ...q,
  //           required: true,
  //           scoring_config: {
  //             ...q.scoring_config,
  //             type: newType
  //           }
  //         };
  //       }
  //       return q;
  //     });
  //     updateReduxAssessment(updated);
  //     return updated;
  //   });
  // };

  const handleToggleMustHave = (id) => {
    setQuestions(prev =>
      prev.map(q => {
        if (q.id !== id) return q;

        const isMust = q.scoring_config?.type === "must_have";

        return {
          ...q,
          required: true,
          scoring_config: {
            ...(q.scoring_config || {}),
            type: isMust ? "weighted" : "must_have",
            weightage: isMust ? (q.scoring_config.weightage || 0) : 0
          }
        };
      })
    );
  };


  // const handleToggleRequired = (id) => {
  //   setQuestions((prev) => {
  //     const updated = prev.map((q) => (q.id === id ? { ...q, required: !q.required } : q));
  //     updateReduxAssessment(updated);
  //     return updated;
  //   });
  // };

  const handleToggleRequired = (id) => {
    setQuestions(prev =>
      prev.map(q =>
        q.id === id ? { ...q, required: !q.required } : q
      )
    );
  };


  const addCustomQuestion = (type) => {
    const nextId = (questions[questions.length - 1]?.id || 0) + 1;
    const base = { id: nextId, type, question: '', required: false, __source: 'custom' };
    let q;
    if (type === 'OPEN_ENDED') {
      q = { ...base, scoring_config: { type: 'ai_evaluation', weightage: 0 } };
    } else if (type === 'BINARY') {
      q = { ...base, scoring_config: { type: 'must_have', yes_points: 10, no_points: 0 }, scoring_logic: { yes: 'continue', no: 'auto_reject' } };
    } else if (type === 'MULTIPLE_CHOICE_SINGLE' || type === 'MULTIPLE_CHOICE_MULTI') {
      q = { ...base, options: [{ text: 'Option 1', points: 0 }, { text: 'Option 2', points: 0 }], scoring_config: { type: 'weighted', max_points: 10, weightage: 0 } };
    }
    setQuestions((prev) => {
      const withNew = [...prev, q];
      const redistributed = redistributeWeightsForNewQuestion(withNew, q.id, 10);
      // updateReduxAssessment(redistributed);
      return redistributed;
    });
    setSelectedQuestions((prev) => ({ ...prev, [nextId]: true })); // Default to selected
    handleCloseTypeMenu();
    handleCloseAdd();
    setLastAddedQuestionId(nextId);
  };

  const openAddFromAssessments = () => {
    // Open dialog with no default selection
    setSelectedAssessmentId('');
    setSelectedAssessmentQuestionIds([]);
    setAssessOpen(true);
    handleCloseAdd();
  };

  const extractQuestionsFromAssessment = (assessmentItem) => {
    if (!assessmentItem) return [];
    const formQs = assessmentItem?.form;
    if (Array.isArray(formQs) && formQs.length > 0) {
      // New flow: form already contains app-schema questions
      const looksLikeAppSchema = typeof formQs[0]?.type === 'string' && Array.isArray(formQs[0]?.options || formQs[0]?.options === undefined);
      if (looksLikeAppSchema) {
        return formQs.map((q, idx) => ({ id: q.id ?? idx + 1, ...q }));
      }
      // Legacy fallback: convert R/C/T to app schema
      const typeMap = { R: 'MULTIPLE_CHOICE_SINGLE', C: 'MULTIPLE_CHOICE_MULTI', T: 'OPEN_ENDED' };
      return formQs.map((f, idx) => ({
        id: f.id ?? idx + 1,
        type: typeMap[f.type] || 'OPEN_ENDED',
        question: f.question || '',
        required: f.required ?? false,
        options: (f.options || []).map((t, i) => ({ text: String(t), points: Array.isArray(f.answers) ? (f.answers[i] ?? 0) : 0 })),
        scoring_config: { type: f.type === 'T' ? 'ai_evaluation' : 'weighted', max_points: f.marks ?? 10 },
      }));
    }
    return [];
  };

  // When using Existing assessment (preselected or user selected), load its questions
  useEffect(() => {
    if (!selectedExistingAssessmentId) return;
    const items = normalizeAssessments();
    const item = items.find((a) => {
      const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
      return id === selectedExistingAssessmentId;
    });
    if (!item) return;

    const qs = extractQuestionsFromAssessment(item);
    if (Array.isArray(qs) && qs.length > 0) {
      const payload = { success: true, data: { questions: qs } };
      dispatch(setAssessmentQuestions(payload));
      setAssessmentData(payload);
    }
  }, [selectedExistingAssessmentId, normalizeAssessments, dispatch]);

  const currentAssessment = React.useMemo(() => {
    const items = normalizeAssessments();
    return items.find((a) => {
      const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
      return id === selectedAssessmentId;
    });
  }, [selectedAssessmentId, normalizeAssessments]);

  // Note: In "Add Questions From Assessments", we only append selected questions via
  // handleAddSelectedQuestions(). Do not replace the entire AI tab content here.

  const toggleSelectAssessmentQuestion = (qid) => {
    setSelectedAssessmentQuestionIds((prev) => (prev.includes(qid) ? prev.filter((id) => id !== qid) : [...prev, qid]));
  };

  const handleAddSelectedQuestions = () => {
    if (!currentAssessment) return setAssessOpen(false);
    const questions = extractQuestionsFromAssessment(currentAssessment);
    const sourceQuestions = questions.filter((q) => selectedAssessmentQuestionIds.includes(q.id));
    if (sourceQuestions.length === 0) return setAssessOpen(false);

    const newQuestionIds = [];
    setQuestions((prev) => {
      let nextId = (prev[prev.length - 1]?.id || 0) + 1;
      const clones = sourceQuestions.map((q) => {
        const cloned = JSON.parse(JSON.stringify(q));
        const newId = nextId;
        newQuestionIds.push(newId);
        nextId += 1;
        cloned.id = newId;
        cloned.__source = 'custom';
        // Ensure weighted config has weightage field
        if (cloned.scoring_config?.type === 'weighted') {
          cloned.scoring_config.weightage = Number(cloned.scoring_config.weightage ?? 0);
        }
        return cloned;
      });
      // Append then redistribute for each new question sequentially with target 10
      let nextList = [...prev, ...clones];
      newQuestionIds.forEach((nid) => {
        nextList = redistributeWeightsForNewQuestion(nextList, nid, 10);
      });
      // updateReduxAssessment(nextList);
      return nextList;
    });
    // Set all added questions as selected by default
    setSelectedQuestions((prev) => {
      const newSelections = {};
      newQuestionIds.forEach((id) => {
        newSelections[id] = true;
      });
      return { ...prev, ...newSelections };
    });
    setAssessOpen(false);
    if (newQuestionIds.length > 0) {
      setLastAddedQuestionId(newQuestionIds[newQuestionIds.length - 1]);
    }
  };

  const transformAiToAssessmentForm = React.useCallback((aiQuestions = []) => {
    // New flow: save app-schema questions directly into form
    return aiQuestions.map((q) => ({ ...q }));
  }, []);

  const handleOpenSaveDialog = () => {
    // const source = assessmentFromRedux || assessmentData || data || {};

    const selectedQs = questions.filter(q => selectedQuestions[q.id]);
    // Prefer the last saved/updated name from redux (generate_assessment.name).
    const preferredName = jobRoot?.generate_assessment?.name;

    // Defaults from redux if present
    let suggested = preferredName || '';
    let categoryId = jobRoot?.generate_assessment?.categoryId || '';
    const webformId = jobRoot?.webform || '';

    // If coming from a draft with an existing assessment, try to prefill from that assessment
    const existingAssessmentId =
      jobRoot?.generate_assessment?.id || jobRoot?.assessment || selectedExistingAssessmentId;

    if ((!suggested || !categoryId) && existingAssessmentId) {
      const items = normalizeAssessments();
      const item = items.find((a) => {
        const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
        return id === existingAssessmentId;
      });
      if (item) {
        // Fill name
        suggested =
          suggested ||
          item.name ||
          item.title ||
          item.label ||
          `Assessment ${existingAssessmentId}`;
        // Fill category (supports various shapes)
        categoryId =
          categoryId ||
          item.category?.id ||
          item.category_id ||
          item.category_uuid ||
          item.category ||
          item.categoryId ||
          '';
      }
    }

    setNewAssessmentName(suggested);
    if (categoryId) setSelectedCategoryId(categoryId);
    if (webformId) setSelectedWebformId(webformId);
    setSaveDialogOpen(true);
  };
  const handleCloseSaveDialog = () => setSaveDialogOpen(false);

  const handleSaveAssessment = async () => {
    try {
      const trimmed = (newAssessmentName || '').trim();
      if (!trimmed) {
        showToast('error', 'Please enter assessment name');
        return;
      }
      if (!selectedCategoryId) {
        showToast('error', 'Please select assessment category');
        return;
      }
      if (!selectedWebformId) {
        showToast('error', 'Please select webform');
        return;
      }
      // Determine the source questions depending on tab and context
      const source = assessmentData || data || {};
      let selectedQs;

      if (activeTab === 'existing' && editJobType === 'cloneJob') {
        // For clone job in existing tab, clone all questions from the selected existing assessment
        const items = normalizeAssessments();
        const item = items.find((a) => {
          const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
          return id === (selectedExistingAssessmentId || jobRoot?.assessment);
        });
        selectedQs = extractQuestionsFromAssessment(item);
        // Transform the selected questions
        transformAiToAssessmentForm(selectedQs);
      } else {
        // For AI-generated questions, filter based on selection
        const aiQs = source?.data?.questions || [];
        selectedQs = aiQs.filter((q) => selectedQuestions[q.id]);
      }

      // Get the final list of selected questions from the main questions array
      selectedQs = questions.filter((q) => selectedQuestions[q.id]);

      if (selectedQs.length === 0) {
        showToast('error', 'Please select at least one question');
        return;
      }
      if (!validateQuestionsArray(selectedQs)) return;
      const form = selectedQs.map((q) => ({ ...q }));
      // Enforce name change when cloning (do not allow using the original assessment name)
      if (editJobType === 'cloneJob') {
        // Try to get original name from generate_assessment or selected existing assessment
        let originalName = jobRoot?.generate_assessment?.name || '';
        if (!originalName) {
          const items = normalizeAssessments();
          const item = items.find((a) => {
            const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
            return id === (selectedExistingAssessmentId || jobRoot?.assessment);
          });
          originalName = item?.name || item?.title || item?.label || '';
        }
        if (originalName && trimmed.toLowerCase() === String(originalName).toLowerCase()) {
          showToast('error', 'Please change assessment name for the cloned job');
          return;
        }
      }
      const categoriesList = (assesmentCategoriesData?.data) || assesmentCategoriesData || [];
      const selectedCategory = categoriesList.find((c) => (c.id || c._id || c.uuid || c.name) === selectedCategoryId) || {};
      // New flow: no dynamic_assessment_data; save at root
      // If we already have an assessment id (from previous save or draft), update it; otherwise create new
      let existingAssessmentId = jobRoot?.generate_assessment?.id || jobRoot?.assessment;
      // Force create-new when cloning
      if (editJobType === 'cloneJob') existingAssessmentId = null;
      if (existingAssessmentId) {
        const payload = {
          name: trimmed,
          category: selectedCategoryId,
          form,
        };
        await updateAssesment({ data: payload, id: existingAssessmentId }).unwrap();
        const nextGenerate = { ...(jobRoot?.generate_assessment || {}), id: existingAssessmentId, name: trimmed, categoryId: selectedCategoryId };
        dispatch(jobAction({ assessment: existingAssessmentId, webform: selectedWebformId, generate_assessment: nextGenerate }));
        showToast('success', 'Assessment updated');
      } else {
        const created = await addAssesment({
          name: trimmed,
          category: selectedCategoryId,
          form,
        }).unwrap();
        const createdData = created?.data || created || {};
        const createdAssessmentId = createdData?.id || createdData?._id || createdData?.uuid || createdData?.assessment_id || createdData?.assessment?.id;
        const nextGenerate = { ...(jobRoot?.generate_assessment || {}), id: createdAssessmentId, name: trimmed, categoryId: selectedCategoryId };
        dispatch(jobAction({ assessment: createdAssessmentId, webform: selectedWebformId, generate_assessment: nextGenerate }));
        showToast('success', 'Assessment saved');
      }
      setSaveDialogOpen(false);
      // resolve any pending beforeNext
      if (pendingBeforeNextResolve.current) {
        pendingBeforeNextResolve.current(true);
        pendingBeforeNextResolve.current = null;
      }
    } catch (err) {
      const msg = err?.data?.msg || 'Failed to save assessment';
      showToast('error', msg);
    }
  };


  const pendingBeforeNextResolve = React.useRef(null);

  React.useImperativeHandle(ref, () => ({
    // FINAL STEP: Dispatch all synced data to Redux
    beforeNext: () => {
      // Existing tab: require assessment and webform selection; store to redux
      if (activeTab === 'existing') {
        if (!selectedExistingAssessmentId) {
          showToast('error', 'Please select an assessment');
          return Promise.resolve(false);
        }
        if (!selectedWebformId) {
          showToast('error', 'Please select a webform');
          return Promise.resolve(false);
        }
        // For clone job, force creating a new assessment instead of using existing one
        if (editJobType === 'cloneJob') {
          return new Promise((resolve) => {
            pendingBeforeNextResolve.current = resolve;
            // Prefill suggested name as copy
            const items = normalizeAssessments();
            const item = items.find((a) => {
              const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
              return id === selectedExistingAssessmentId;
            });
            const baseName = item?.name || item?.title || item?.label || 'Assessment';
            setNewAssessmentName(`${baseName} (Copy)`);
            // Try to carry category if present
            const catId = item?.category?.id || item?.category_id || item?.category_uuid || item?.category || item?.categoryId || '';
            if (catId) setSelectedCategoryId(catId);
            setSaveDialogOpen(true);
          });
        }
        // Non-clone: proceed with existing selection
        dispatch(jobAction({ assessment: selectedExistingAssessmentId, webform: selectedWebformId }));
        return Promise.resolve(true);
      }
      // AI tab: validate total weightage first (selected questions only)
      // AI tab: validate total weightage first (selected questions only)
      // Also validate questions content like CreateAssessment
      if (!validateSelectedQuestions()) {
        return Promise.resolve(false);
      }
      const total = (questions || []).reduce((sum, q) => {
        if (!selectedQuestions[q.id]) return sum;
        const t = q.scoring_config?.type;
        if (t && t !== 'must_have') {
          return sum + Number(q.scoring_config?.weightage || 0);
        }
        return sum;
      }, 0);
      if (Number(total) !== 100) {
        setWeightageWarningOpen(true);
        return Promise.resolve(false);
      }
      // If just auto-adjusted, show confirmation dialog first
      if (justAutoAdjusted) {
        setAutoAdjustConfirmOpen(true);
        return new Promise((resolve) => {
          // Save the resolve function to call after confirmation
          pendingBeforeNextResolve.current = resolve;
        });
      }
      // If valid, open save modal and resolve on save
      return new Promise((resolve) => {
        pendingBeforeNextResolve.current = resolve;
        handleOpenSaveDialog();
      });
    }
  }), [activeTab, selectedExistingAssessmentId, selectedWebformId, assessmentData, data, selectedQuestions, questions, justAutoAdjusted, editJobType]);


  useEffect(() => {
    if (lastAddedQuestionId != null) {
      const refEl = questionRefs.current[lastAddedQuestionId]?.current;
      if (refEl && typeof refEl.scrollIntoView === 'function') {
        // Allow layout to settle before scrolling
        setTimeout(() => {
          refEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Try to focus the primary question input (visible, enabled)
          const isFocusable = (el) => {
            if (!el) return false;
            const style = window.getComputedStyle(el);
            const notHidden = style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
            const enabled = !el.disabled && !el.readOnly;
            const inDoc = el.offsetParent !== null || style.position === 'fixed';
            return notHidden && enabled && inDoc;
          };
          let input = refEl.querySelector('input[placeholder="Enter your question"], textarea[placeholder="Enter your question"]');
          if (!isFocusable(input)) {
            const candidates = Array.from(refEl.querySelectorAll('input[type="text"], textarea'));
            input = candidates.find(isFocusable) || null;
          }
          if (input && typeof input.focus === 'function') {
            setTimeout(() => {
              input.focus();
              if (typeof input.select === 'function') {
                input.select();
              }
            }, 120);
          }
          // Reset to enable repeated scrolling events on subsequent adds
          setLastAddedQuestionId(null);
        }, 50);
      }
    }
  }, [questions, lastAddedQuestionId]);

  // Observe visibility of the Total Match Score Weightage section and log to console
  useEffect(() => {
    const element = weightageVisibilityRef.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Logs true when visible, false when not visible
          // eslint-disable-next-line no-console
          // console.log('Total Match Score Weightage visible:', entry.isIntersecting);
          if (typeof onWeightageVisibilityChange === 'function') {
            onWeightageVisibilityChange(entry.isIntersecting);
          }
        });
      },
      { root: null, rootMargin: "-67px 0px 0px 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [activeTab, onWeightageVisibilityChange]);

  // Emit Total Match Score Weightage percent to parent when it changes
  // const totalWeightagePercent = React.useMemo(() => {
  //   if (activeTab !== 'ai') return 0;
  //   const total = (questions || []).reduce((sum, q) => {
  //     if (!selectedQuestions[q.id]) return sum;
  //     const t = q.scoring_config?.type;
  //     if (t && t !== 'must_have') {
  //       return sum + Number(q.scoring_config?.weightage || 0);
  //     }
  //     return sum;
  //   }, 0);
  //   return Math.min(100, Math.max(0, Number(total)));
  // }, [activeTab, questions, selectedQuestions]);
  const { totalWeightagePercent, overflowPercent } = React.useMemo(() => {
    if (activeTab !== 'ai') return { totalWeightagePercent: 0, overflowPercent: 0 };

    const total = (questions || []).reduce((sum, q) => {
      if (!selectedQuestions[q.id]) return sum;
      const t = q.scoring_config?.type;
      if (t && t !== 'must_have') {
        return sum + Number(q.scoring_config?.weightage || 0);
      }
      return sum;
    }, 0);

    return {
      totalWeightagePercent: Math.min(100, Math.max(0, Number(total))),
      overflowPercent: total > 100 ? total - 100 : 0,
    };
  }, [activeTab, questions, selectedQuestions]);


  useEffect(() => {
    if (typeof onWeightagePercentChange === 'function') {
      // Emit the actual total (can exceed 100) so parent can reflect overflow state
      onWeightagePercentChange(Number(totalWeightagePercent) + Number(overflowPercent || 0));
    }
  }, [totalWeightagePercent, overflowPercent, onWeightagePercentChange]);


  return (
    <Box sx={{ position: 'relative', opacity: 1, borderRadius: '10px 10px 0 0', marginBottom: "48px", background: '#ffffff', width: '100vw' }}>
      <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ '& .MuiTab-root': { fontSize: { xs: 12, md: 16 }, fontWeight: 500, textTransform: 'none' }, '& .MuiTab-root.Mui-selected': { fontWeight: 600 }, '& .MuiTabs-indicator': { height: 3 } }}
        textColor="primary" indicatorColor="primary">
        <Tab value="ai" label="AI-Generated Assessment" sx={{ flex: 1, sm: "auto", maxWidth: 250 }} />
        <Tab value="existing" label="Use Existing Assessment" sx={{ flex: { xs: 1, sm: "auto" }, maxWidth: 250 }} />
      </Tabs>

      <Divider sx={{ mb: 2, borderBottomWidth: 1, borderColor: '#808080' }} />

      {/* Assessment Loader Modal */}
      <Dialog open={Boolean(isLoading)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }} fullScreen={isDownMd}>
        <Box sx={{ p: { xs: 3, md: 4 } }}>
          <Typography variant="h5" align="center" sx={{ fontWeight: 700, mb: 3 }}>
            Processing Assessment...
          </Typography>
          <Typography align="center" sx={{ fontSize: 36, fontWeight: 700, color: '#1976d2', mb: 1 }}>
            {Math.floor(progress)}%
          </Typography>
          <LinearProgress
            variant="indeterminate"
            sx={{ height: 10, borderRadius: 5, mb: 2 }}
          />

          <Typography align="center" sx={{ color: 'text.secondary' }}>
            Please wait while AI generates screening questions based on the job details
          </Typography>
        </Box>
      </Dialog>

      <Dialog open={weightageWarningOpen} onClose={() => setWeightageWarningOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Match Score Weightage total should be 100%</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 1.5 }}>
            It seems the total weightage of questions is not 100%.
            Please set appropriate weightage to each and every question summing up to 100%.
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            You can always go to the "Assessments" section to edit this later.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleAutoAdjustWeights}>Auto-Adjust</Button>
          <Button variant="contained" onClick={() => setWeightageWarningOpen(false)}>Adjust Manually</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={autoAdjustConfirmOpen} onClose={() => setAutoAdjustConfirmOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Weightage Auto-Adjusted</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 1.5 }}>
            Weightage has been auto-adjusted to 100%. Please review the distribution. If everything looks good, click OK to continue.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => {
            setAutoAdjustConfirmOpen(false);
            setJustAutoAdjusted(false);
            setSaveDialogOpen(false); // force close in case already open
            setTimeout(() => setSaveDialogOpen(true), 0); // always open after confirm
            // Do NOT resolve here! Only resolve after save.
          }}>OK</Button>
        </DialogActions>
      </Dialog>

      {activeTab === 'ai' ? (
        <Box sx={{ display: 'grid', gap: '20px', gridTemplateColumns: { xs: '1fr', lg: '2.3fr 1fr' } }}>
          <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 } }}>


            <Stack direction="row" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="h6">Screening Questions</Typography>
              <div>
                <Button variant="contained" size="small" sx={{ borderRadius: '6px', padding: '8px 12px', cursor: 'pointer' }} disableElevation onClick={handleOpenAdd}>
                  + Add Questions
                </Button>
                <Menu anchorEl={anchorEl} open={addMenuOpen} onClose={handleCloseAdd} keepMounted>
                  <MenuItem onClick={openAddFromAssessments} sx={{ cursor: 'pointer' }}>
                    <ListItemText primary="Add From Assessments" />
                  </MenuItem>
                  <MenuItem onMouseEnter={handleOpenTypeMenu} onClick={handleOpenTypeMenu} sx={{ cursor: 'pointer' }}>
                    <Box display="flex" alignItems="center" width="100%" justifyContent="space-between">
                      <ListItemText primary="Add Custom Question" />
                      <ChevronRight fontSize="small" />
                    </Box>
                  </MenuItem>
                </Menu>
                <Menu
                  anchorEl={submenuAnchorEl}
                  open={typeMenuOpen}
                  onClose={handleCloseTypeMenu}
                  keepMounted
                  anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                  getContentAnchorEl={null}
                >
                  <MenuItem onClick={() => addCustomQuestion('MULTIPLE_CHOICE_MULTI')} sx={{ cursor: 'pointer' }}>
                    <ListItemText primary="Multi Choice Question" />
                  </MenuItem>
                  <MenuItem onClick={() => addCustomQuestion('MULTIPLE_CHOICE_SINGLE')} sx={{ cursor: 'pointer' }}>
                    <ListItemText primary="Single Choice Question" />
                  </MenuItem>
                  <MenuItem onClick={() => addCustomQuestion('OPEN_ENDED')} sx={{ cursor: 'pointer' }}>
                    <ListItemText primary="Open Text Question" />
                  </MenuItem>
                </Menu>
              </div>
            </Stack>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                backgroundColor: '#FFFBD0',
                borderRadius: '10px',
                p: 2,
                mb: 2,
              }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  // animation: `${wigglePulse} 2s ease-in-out infinite`,
                  willChange: 'transform',
                }}
              >
                <AutoAwesomeIcon sx={{ color: '#FFA143', mt: '2px', mr: 1, fontSize: 30 }} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: '#000000',
                    fontSize: '1.1rem',
                    mb: 0.2,
                    backgroundColor: "transparent !important",
                  }}
                >
                  AI Generated screening questions created!
                </Typography>
                <Typography
                  sx={{
                    color: '#000000',
                    fontSize: '0.95rem',
                    opacity: 0.85,
                    backgroundColor: "transparent !important",
                  }}
                >
                  We have generated recommended screening questions based on the job description. You can Review, Edit, or Add your own screening questions.
                </Typography>
              </Box>
            </Box>
            {/* Total Match Score Weightage Bar */}
            {activeTab === 'ai' && (
              (() => {
                // Calculate total weightage for selected questions (not must_have)
                // const totalWeightage = (questions || []).reduce((sum, q) => {
                //   if (!selectedQuestions[q.id]) return sum;
                //   const t = q.scoring_config?.type;
                //   if (t && t !== 'must_have') {
                //     return sum + Number(q.scoring_config?.weightage || 0);
                //   }
                //   return sum;
                // }, 0);
                const percent = Math.min(100, Math.max(0, Number(totalWeightagePercent)));
                const isPerfect = overflowPercent === 0 && percent === 100;
                const isOverflow = overflowPercent > 0;
                const displayPercent = isOverflow ? 100 + Number(overflowPercent) : Number(totalWeightagePercent);
                let progressColor = '#ffa726';
                if (isOverflow) {
                  progressColor = '#f44336';
                } else if (isPerfect) {
                  progressColor = '#4caf50';
                }
                return (
                  <Paper ref={weightageVisibilityRef} variant="outlined" sx={{ mb: 2, p: 1.5, background: '#F8FAFF', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: "wrap", gap: 1.5 }}>
                      <Typography sx={{ fontWeight: 600, fontSize: 13, mr: 0.5, whiteSpace: 'nowrap' }}>Total Match Score Weightage</Typography>
                      <CustomTooltip text="Total of all selected questions weightage should be 100% for best Match Score results." arrow>
                        <InfoOutlined sx={{ fontSize: 18, color: '#1976d2', cursor: 'pointer' }} />
                      </CustomTooltip>
                      <LinearProgress
                        variant="determinate"
                        value={percent}
                        sx={{
                          flex: 1,
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: '#E0E0E0',
                          ml: 1,
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: progressColor,
                          },
                        }}
                      />
                      <Typography sx={{ ml: 1, fontWeight: 500, fontSize: 15, minWidth: 38 }}>{displayPercent}%</Typography>
                    </Box>
                  </Paper>
                );
              })()
            )}
            {questions.map((q, idx) => (
              <Box
                key={q.id}
                draggable
                onDragStart={handleDragStart(q.id)}
                onDragOver={handleDragOver(q.id)}
                onDrop={handleDrop(q.id)}
                onDragEnd={handleDragEnd}
                sx={{
                  cursor: 'grab',
                  opacity: draggingId === q.id ? 0.5 : 1,
                  outline: dragOverId === q.id ? '2px dashed #90caf9' : 'none',
                  borderRadius: '8px',
                }}
              >
                <QuestionCard
                  q={q}
                  displayIndex={idx + 1}
                  onChangeQuestion={handleChangeQuestion}
                  onChangeOption={handleChangeOption}
                  onAddOption={handleAddOption}
                  onRemoveOption={handleRemoveOption}
                  onChangeOptionPoints={handleChangeOptionPoints}
                  onChangeWeightage={handleChangeWeightage}
                  onDeleteQuestion={handleDeleteQuestion}
                  selected={!!selectedQuestions[q.id]}
                  onToggleSelect={() => handleToggleSelect(q.id)}
                  onToggleMustHave={handleToggleMustHave}
                  onToggleRequired={handleToggleRequired}
                  scrollRef={getQuestionRef(q.id)}
                />
              </Box>
            ))}
            {draggingId != null && (
              <Box
                onDragOver={(e) => { e.preventDefault(); }}
                onDrop={handleDropAtEnd}
                sx={{ height: 24, border: '2px dashed #90caf9', borderRadius: '8px', m: 0.5 }}
              />
            )}
            {/* Bottom Add Questions Button */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <Button variant="contained" size="small" sx={{ borderRadius: '6px', padding: '8px 12px', cursor: 'pointer' }} disableElevation onClick={handleOpenAdd}>
                + Add Questions
              </Button>
            </Box>
          </Paper>

          <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 } }}>
            <Typography variant="h6">Screening Questions Preview</Typography>
            <Typography sx={{ mb: 1.5 }}>Please answer following questions to apply</Typography>
            {questions
              .filter((q) => !!selectedQuestions[q.id])
              .map((q) => (
                <PreviewQuestion key={q.id} q={q} value={previewAnswers[q.id]} onChange={handlePreviewChange} />
              ))}
          </Paper>
        </Box>
      ) : (
        <Box sx={{ width: { xs: '274px', sm: 'auto' } }}>
          <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, width: '100%', minHeight: '40vh' }}>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>Assessment</Typography>
                <FormControl fullWidth size="small" sx={{ width: { xs: '245px', sm: '100%' }, mb: { xs: 2, md: 0 }, '& .MuiOutlinedInput-root': { borderRadius: 1, backgroundColor: '#FFFFFF' } }}>
                  <InputLabel id="existing-assess-label">Select Assessment</InputLabel>
                  <MUISelect
                    labelId="existing-assess-label"
                    label="Select Assessment"
                    value={selectedExistingAssessmentId}
                    onChange={(e) => setSelectedExistingAssessmentId(e.target.value)}
                    disabled={isAssessmentsLoading}
                    MenuProps={{ PaperProps: { style: { maxHeight: 48 * 4 } } }}
                  >
                    {normalizeAssessments().map((a) => {
                      const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
                      const name = a?.name || a.title || a.label || `Assessment ${id}`;
                      return (
                        <MenuItem key={id} value={id}>{name}</MenuItem>
                      );
                    })}
                  </MUISelect>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>Webform</Typography>
                <FormControl fullWidth size="small" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1, backgroundColor: '#FFFFFF' } }}>
                  <InputLabel id="existing-webform-label">Select Webform</InputLabel>
                  <MUISelect
                    labelId="existing-webform-label"
                    label="Select Webform"
                    value={selectedWebformId}
                    onChange={(e) => setSelectedWebformId(e.target.value)}
                    disabled={isWebformsLoading}
                    MenuProps={{ PaperProps: { style: { maxHeight: 48 * 4 } } }}
                  >
                    {(webformsData?.data || webformsData || []).map((wf) => {
                      const id = wf.id || wf._id || wf.uuid || wf.slug || wf.name;
                      const name = wf.name || wf.title || wf.label || `Webform ${id}`;
                      return (
                        <MenuItem key={id} value={id}>{name}</MenuItem>
                      );
                    })}
                  </MUISelect>
                </FormControl>
              </Box>
            </Box>
          </Paper>
        </Box>
      )}

      <Dialog open={saveDialogOpen} onClose={handleCloseSaveDialog} fullWidth maxWidth="sm">
        <DialogTitle>Save Assessment And Select Webform</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Assessment Name"
            value={newAssessmentName}
            onChange={(e) => setNewAssessmentName(e.target.value)}
            margin="normal"
            placeholder="Enter assessment name"
          />
          <FormControl fullWidth sx={{ mt: 1, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}>
            <InputLabel id="assess-cat-label">Assessment Category</InputLabel>
            <MUISelect
              labelId="assess-cat-label"
              label="Assessment Category"
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
            >
              {((assesmentCategoriesData?.data) || assesmentCategoriesData || []).map((c) => (
                <MenuItem key={c.id || c._id || c.uuid || c.name} value={c.id || c._id || c.uuid || c.name}>{c.name || c.label}</MenuItem>
              ))}
              <MenuItem
                onClick={() => {
                  setAddCategoryModalOpen(true);
                  setNewCategoryName('');
                }}
                sx={{ color: 'primary.main', fontWeight: 600 }}
              >
                + Add New Category
              </MenuItem>
            </MUISelect>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}>
            <InputLabel id="assess-webform-label">Select Webform</InputLabel>
            <MUISelect
              labelId="assess-webform-label"
              label="Select Webform"
              value={selectedWebformId}
              onChange={(e) => setSelectedWebformId(e.target.value)}
            >
              {(webformsData?.data || webformsData || []).map((wf) => {
                const id = wf.id || wf._id || wf.uuid || wf.slug || wf.name;
                const name = wf.name || wf.title || wf.label || `Webform ${id}`;
                return (
                  <MenuItem key={id} value={id}>{name}</MenuItem>
                );
              })}
            </MUISelect>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseSaveDialog} disabled={addAssesmentInfo.isLoading}>Cancel</Button>
          <Button onClick={handleSaveAssessment} variant="contained" disabled={addAssesmentInfo.isLoading}>
            {addAssesmentInfo.isLoading ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog fullWidth maxWidth="md" open={assessOpen} onClose={() => setAssessOpen(false)} scroll="paper" fullScreen={isDownLg}>
        <DialogTitle sx={{ pr: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', position: 'sticky', top: 0, zIndex: 3, bgcolor: '#fff' }}>Add Questions From Assessments</DialogTitle>
        <DialogContent dividers sx={{ maxHeight: { xs: '70vh', md: '65vh' }, overflowY: 'auto', pt: 2.5, pb: 10 }}>
          <FormControl fullWidth size="small" sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 1 } }} variant="outlined">
            <InputLabel id="assess-label" shrink sx={{ bgcolor: '#fff', px: 0.5 }}>Select Assessment to Add Questions</InputLabel>
            <MUISelect
              labelId="assess-label"
              label="Select Assessment to Add Questions"
              value={selectedAssessmentId}
              onChange={(e) => setSelectedAssessmentId(e.target.value)}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) return <span style={{ color: 'rgba(0,0,0,0.6)' }}>Select assessment</span>;
                const a = normalizeAssessments().find((x) => {
                  const id = x.id || x._id || x.uuid || x.assessment_id || x.slug || x.name;
                  return id === selected;
                });
                const name = a?.name || a?.title || a?.label || String(selected);
                return name;
              }}
            >
              <MenuItem value=""><span style={{ color: 'rgba(0,0,0,0.6)' }}>Select assessment</span></MenuItem>
              {normalizeAssessments().map((a) => {
                const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
                const name = a?.name || a.title || a.label || `Assessment ${id}`;
                return (
                  <MenuItem key={id} value={id}>{name}</MenuItem>
                );
              })}
            </MUISelect>
          </FormControl>
          <Stack spacing={1.25} sx={{ mt: 0.5 }}>
            {selectedAssessmentId ? extractQuestionsFromAssessment(currentAssessment).map((q) => (
              <Paper key={q.id} variant="outlined" sx={{ p: 1.25 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                  <Checkbox size="small" checked={selectedAssessmentQuestionIds.includes(q.id)} onChange={() => toggleSelectAssessmentQuestion(q.id)} sx={{ alignSelf: 'flex-start' }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 0.5 }}>{`Question ${q.id}`}</Typography>
                    <TextField size="small" value={q.question} InputProps={{ readOnly: true, }} fullWidth />
                  </Box>
                </Stack>
              </Paper>
            )) : (
              <Typography sx={{ color: 'text.secondary', px: 0.5 }}>Please select an assessment to preview its questions.</Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ position: 'sticky', bottom: 0, bgcolor: '#fff', borderTop: '1px solid', borderColor: 'divider', py: 1, zIndex: 2, boxShadow: '0 -4px 12px rgba(0,0,0,0.04)' }}>
          <Button onClick={() => setAssessOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleAddSelectedQuestions} disabled={!selectedAssessmentId || selectedAssessmentQuestionIds.length === 0}>Add Questions</Button>
        </DialogActions>
      </Dialog>

      {/* Add Category Modal - Placed at the root level of the component */}
      <CandidateSettingModal
        open={addCategoryModalOpen}
        handleClose={() => setAddCategoryModalOpen(false)}
        onChange={addCategoryChangeHandler}
        addClickHandler={addCategoryClickHandler}
        loadingbtn={btnLoader}
      />
      <InsufficientCreditsModal
        open={openCreditModal}
        onClose={() => setOpenCreditModal(false)}
        availableCredits={availableCredits}
        totalCredit={creditHistory?.total_credit}
        cost={creditsData?.data?.required_credit ? creditsData?.data?.required_credit : creditsError?.data?.required_credit}
      />
    </Box>
  );
});

export default SelectAssessment;