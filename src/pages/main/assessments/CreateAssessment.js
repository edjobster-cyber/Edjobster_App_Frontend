import React, { useState, useEffect, useMemo, useRef } from 'react';
import IconButton from '@mui/material/IconButton';
import { Link as RouterLink, useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import './create-assesment.css';
import Grid from '@mui/material/Grid';

// material
import { Card, Button, Container, Stack, Typography, FormControl, Select, MenuItem, InputLabel, Checkbox, Box, TextareaAutosize, Tooltip, ListItemIcon, Modal, useMediaQuery, CircularProgress, Autocomplete, Paper, Chip, FormControlLabel, InputAdornment, RadioGroup, Radio, Menu, ListItemText, LinearProgress, Select as MUISelect, DialogContent, DialogTitle, Dialog, DialogActions } from '@mui/material';
import PhoneInput from 'react-phone-input-2';
import AddIcon from '@mui/icons-material/Add'
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DragIndicator from '@mui/icons-material/DragIndicator';
import Close from '@mui/icons-material/Close';
import TextField from '@mui/material/TextField';
import { ArrowBack, ChevronRight } from '@mui/icons-material';
import PreviewAssesment from './PreviewAssesment';
import { showToast } from '../../../utils/toast';
import { useAddAssesmentMutation, useGetAssesmentQuery, useUpdateAssesmentMutation } from '../../../redux/services/main/AssesmentService';
import {
  useGetAssesmentQuestionsQuery,
  useAddAssesmentQuestionsMutation,
  useDeleteAssesmentQuestionsMutation,
} from '../../../redux/services/main/AssesmentQuestionsService';
import { useGetAssesmentCategoryQuery, useUpdateAssesmentCategoryMutation } from '../../../redux/services/main/AssesmentCatagoriesservice';
import { useGetCompanyInfoQuery } from "../../../redux/services/settings/CareerSiteService"
import Iconify from '../../../components/Iconify';
import CandidateSettingModal from "../../settings/candidate-settings/CandidateSettingsModal";
import vector from "../../../assets/images/backward.png"
import Back from '../../../assets/images/back.svg';
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import ConfirmationDialog from '../ConfirmationDialog';
import { QuestionCard, PreviewQuestion } from './QuestionComponents';
import CustomTooltip from '../../../components/CustomTooltip';



const CreateAssessment = ({ isModal, onClose }) => {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const { state } = useLocation();
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const [editValue, setEditValue] = useState({
    id: undefined,
    name: '',
  });
  const [showComponent, setShowComponent] = useState(false);
  const [showOtherComponent, setShowOtherComponent] = useState(true);
  const [checked, setChecked] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [btnLoader, setBtnLoader] = useState(false);
  const navigate = useNavigate()
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const { id: assessmentEditId } = useParams();
  const [updateAssesment, updateAssesmentInfo] = useUpdateAssesmentMutation();
  const [updateAssessmentCategories, updateAssessmentCategoriesInfo] = useUpdateAssesmentCategoryMutation();
  const { data: assesmentCategoryData, refetch: categoryRefetch, isLoading: isAssesmentQuestionsLoading } = useGetAssesmentCategoryQuery();
  const { data: webformData, refetch: webformDataRefetch, isLoading: isWebformLoading } = useGetModulesTypesDetailsQuery("assessment");
  const assesmentCategoriesData = assesmentCategoryData;

  const [draggingId, setDraggingId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const [formData, setFormData] = useState({});

  const [isWeightageBarVisible, setIsWeightageBarVisible] = useState(true);
  const weightageBarRef = React.useRef(null);
  useEffect(() => {
    categoryRefetch();
    webformDataRefetch();
  }, [])

  useEffect(() => {
    if (updateAssessmentCategoriesInfo.isSuccess) {
      showToast('success', 'Assessments Category successfully Added.');
      setEditModalOpen(false);
      categoryRefetch()
    }
    if (updateAssessmentCategoriesInfo.isError) {
      showToast('error', updateAssessmentCategoriesInfo.error.data.msg);
      updateAssessmentCategoriesInfo.reset();
    }
  }, [updateAssessmentCategoriesInfo])

  const { data: assesmentQuestionsData, refetch } = useGetAssesmentQuestionsQuery(assessmentEditId, {
    skip: assessmentEditId === undefined,
  });
  const [addAssesmentQuestions, addAssesmentQuestionsInfo] = useAddAssesmentQuestionsMutation();
  const [deleteAssesmentQuestions] = useDeleteAssesmentQuestionsMutation();
  const [addAssesment, addAssesmentInfo] = useAddAssesmentMutation();
  const [currentSelectedType, setCurrentSelectedType] = useState('');
  const [assesmentName, setAssesmentName] = useState(
    assessmentEditId && assesmentQuestionsData ? assesmentQuestionsData.assesment.name : ''
  );
  const [selectedAssesmentCategory, setSelectedAssesmentCategory] = useState(
    assessmentEditId && assesmentQuestionsData ? assesmentQuestionsData.assesment.category : ''
  );
  const [assesmentId, setAssesmentId] = useState(assessmentEditId);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState();

  const [questions, setQuestions] = useState([]);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [refreshDialogOpen, setRefreshDialogOpen] = useState(false);

  // Track initial state to detect unsaved changes
  const [initialFormData, setInitialFormData] = useState({});
  const [initialQuestions, setInitialQuestions] = useState([]);
  const [initialAssessmentName, setInitialAssessmentName] = useState('');
  const [initialCategory, setInitialCategory] = useState('');

  // Initialize and re-attach observer after questions state is defined
  useEffect(() => {
    const el = weightageBarRef.current;
    if (!el) return; // wait until the element mounts
    if (typeof IntersectionObserver === 'undefined') {
      setIsWeightageBarVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setIsWeightageBarVisible(entry.isIntersecting);
    }, { root: null, rootMargin: "-67px 0px 0px 0px", threshold: 0 });
    observer.observe(el);
    return () => {
      try { observer.disconnect(); } catch (_) { /* noop */ }
    };
  }, [questions]);

  // Save dialog state
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [newAssessmentName, setNewAssessmentName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');

  const handleCloseSaveDialog = () => setSaveDialogOpen(false);

  // Screening questions builder state/handlers
  const [anchorEl, setAnchorEl] = useState(null);
  const addMenuOpen = Boolean(anchorEl);
  const [submenuAnchorEl, setSubmenuAnchorEl] = useState(null);
  const typeMenuOpen = Boolean(submenuAnchorEl);

  const questionRefs = useRef(new Map());
  const getQuestionRef = (questionId) => {
    if (!questionRefs.current.has(questionId)) {
      questionRefs.current.set(questionId, React.createRef());
    }
    return questionRefs.current.get(questionId);
  };

  const [touchedFields, setTouchedFields] = useState({});

  const handleFieldTouch = (fieldName) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  const handleDragStart = (id) => (e) => {
    setDraggingId(id);
    try { e.dataTransfer.effectAllowed = 'move'; } catch (err) { /* noop */ }
  };
  const handleDragOver = (id) => (e) => {
    e.preventDefault();
    if (dragOverId !== id) setDragOverId(id);
  };

  const handleOpenAdd = (e) => setAnchorEl(e.currentTarget);
  const handleCloseAdd = () => setAnchorEl(null);

  const reorderById = (sourceId, targetId, placeAtEnd = false) => {
    setQuestions((prev) => {
      const sourceIndex = prev.findIndex((q) => q.id === sourceId);
      const targetIndex = placeAtEnd ? prev.length : prev.findIndex((q) => q.id === targetId);
      if (sourceIndex === -1 || (!placeAtEnd && targetIndex === -1)) return prev;
      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      const insertAt = placeAtEnd ? next.length : targetIndex;
      next.splice(insertAt, 0, moved);
      return next;
    });
  };

  const handleDrop = (id) => (e) => {
    e.preventDefault();
    if (draggingId != null && draggingId !== id) {
      reorderById(draggingId, id, false);
    }
    setDraggingId(null);
    setDragOverId(null);
  };

  const handleDropAtEnd = (e) => {
    e.preventDefault();
    if (draggingId != null) {
      reorderById(draggingId, null, true);
    }
    setDraggingId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverId(null);
  };

  // Preview answers state
  const [previewAnswers, setPreviewAnswers] = useState({});
  const handlePreviewChange = (id, value) => {
    setPreviewAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const [selectedQuestions, setSelectedQuestions] = useState({});
  const hasInitializedSelectionRef = useRef(false);

  // Assessment import functionality
  const { data: assesmentApiData, isLoading: isAssessmentsLoading } = useGetAssesmentQuery();
  const [assessOpen, setAssessOpen] = useState(false);
  const [selectedAssessmentQuestionIds, setSelectedAssessmentQuestionIds] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');

  // Validation functionality
  const [weightageWarningOpen, setWeightageWarningOpen] = useState(false);
  const [autoAdjustConfirmOpen, setAutoAdjustConfirmOpen] = useState(false);
  const [justAutoAdjusted, setJustAutoAdjusted] = useState(false);

  const handleToggleSelect = (id) => {
    setSelectedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Helper function to normalize assessments data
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

  // Helper function to extract questions from assessment
  const extractQuestionsFromAssessment = (assessmentItem) => {
    if (!assessmentItem) return [];
    const dq = assessmentItem?.dynamic_assessment_data?.assessment_questions?.questions;
    if (Array.isArray(dq) && dq.length > 0) {
      // Normalize potential variations from dynamic assessments
      const normalizeQuestionType = (raw) => {
        const t = String(raw || '').toUpperCase().replace(/\s|-/g, '_');
        if (['R', 'S', 'SINGLE', 'SINGLE_CHOICE', 'MULTIPLE_CHOICE_SINGLE', 'BINARY'].includes(t)) return 'MULTIPLE_CHOICE_SINGLE';
        if (['C', 'M', 'MULTI', 'MULTIPLE', 'MULTIPLE_CHOICE', 'MULTIPLE_CHOICE_MULTI'].includes(t)) return 'MULTIPLE_CHOICE_MULTI';
        if (['T', 'O', 'OPEN', 'OPEN_ENDED', 'OPENENDED', 'TEXT', 'SUBJECTIVE'].includes(t)) return 'OPEN_ENDED';
        return 'OPEN_ENDED';
      };

      const mapOptions = (options, answers) => {
        const arr = Array.isArray(options) ? options : [];
        return arr.map((opt, i) => {
          const text = String((opt && typeof opt === 'object') ? (opt.text ?? opt.label ?? opt.value ?? '') : (opt ?? ''));

          let points = 0;
          const explicitPoints = (opt && typeof opt === 'object') ? opt.points : undefined;
          const numeric = Number(explicitPoints);
          if (Number.isFinite(numeric)) {
            points = numeric;
          } else if (Array.isArray(answers)) {
            const fromAnswers = answers[i];
            points = Number.isFinite(Number(fromAnswers)) ? Number(fromAnswers) : 0;
          }

          return { text, points };
        });
      };

      return dq.map((q, idx) => ({
        id: q.id ?? idx + 1,
        type: normalizeQuestionType(q.type),
        question: q.question || q.text || '',
        required: q.required ?? false,
        options: mapOptions(q.options || q.choices || q.options_list, q.answers),
        scoring_config: { type: (normalizeQuestionType(q.type) === 'OPEN_ENDED') ? 'ai_evaluation' : 'weighted', max_points: q.marks ?? q.max_points ?? 10 },
        __source: q.__source || 'custom'
      }));
    }
    // Support both shapes: form: Question[] and form: { questions: Question[] }
    const formQs = Array.isArray(assessmentItem?.form)
      ? assessmentItem?.form
      : assessmentItem?.form?.questions;
    if (Array.isArray(formQs) && formQs.length > 0) {
      const normalizeQuestionType = (raw) => {
        const t = String(raw || '').toUpperCase().replace(/\s|-/g, '_');
        if (['R', 'S', 'SINGLE', 'SINGLE_CHOICE', 'MULTIPLE_CHOICE_SINGLE', 'BINARY'].includes(t)) return 'MULTIPLE_CHOICE_SINGLE';
        if (['C', 'M', 'MULTI', 'MULTIPLE', 'MULTIPLE_CHOICE', 'MULTIPLE_CHOICE_MULTI'].includes(t)) return 'MULTIPLE_CHOICE_MULTI';
        if (['T', 'O', 'OPEN', 'OPEN_ENDED', 'OPENENDED', 'TEXT', 'SUBJECTIVE'].includes(t)) return 'OPEN_ENDED';
        return 'OPEN_ENDED';
      };

      return formQs.map((f, idx) => {
        const normType = normalizeQuestionType(f.type);
        const optionsArray = (f.options || []).map((t, i) => {
          const text = String((t && typeof t === 'object') ? (t.text ?? t.label ?? t.value ?? '') : (t ?? ''));
          const numeric = Number((t && typeof t === 'object') ? t.points : undefined);
          let points = 0;
          if (Number.isFinite(numeric)) {
            points = numeric;
          } else if (Array.isArray(f.answers)) {
            const answerPoints = f.answers[i];
            points = Number.isFinite(Number(answerPoints)) ? Number(answerPoints) : 0;
          }
          return { text, points };
        });
        return {
          id: f.id ?? idx + 1,
          type: normType,
          question: f.question || '',
          required: f.required ?? false,
          options: optionsArray,
          scoring_config: { type: normType === 'OPEN_ENDED' ? 'ai_evaluation' : 'weighted', max_points: f.marks ?? 10 },
        };
      });
    }
    return [];
  };

  // Get current selected assessment
  const currentAssessment = React.useMemo(() => {
    const items = normalizeAssessments();
    return items.find((a) => {
      const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
      return id === selectedAssessmentId;
    });
  }, [selectedAssessmentId, normalizeAssessments]);
  const handleToggleMustHave = (id) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, scoring_config: { ...(q.scoring_config || {}), type: q.scoring_config?.type === 'must_have' ? 'weighted' : 'must_have' } } : q)));
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, required: !q.required } : q)));
  };
  const handleToggleRequired = (id) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, required: !q.required } : q)));
  };
  const findQuestionIndexById = (id, list = questions) => list.findIndex((q) => q.id === id);
  const handleChangeQuestion = (id, text) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, question: text } : q)));
  };
  const handleChangeOption = (id, optIndex, text) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;

        const options = Array.isArray(q.options)
          ? q.options.map((o, i) => {
            const optionObj = typeof o === "object" ? o : { text: String(o || ""), points: 0 };

            if (i === optIndex) {
              return { ...optionObj, text };
            }

            return optionObj;
          })
          : [];

        return { ...q, options };
      })
    );
  };

  const handleAddOption = (id) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, options: [...(Array.isArray(q.options) ? q.options : []), { text: '', points: 0 }] } : q)));
  };
  const handleRemoveOption = (id, optIndex) => {
    setQuestions((prev) => prev.map((q) => {
      if (q.id !== id) return q;
      const options = Array.isArray(q.options) ? [...q.options] : [];
      if (options.length <= 2) return q;
      options.splice(optIndex, 1);
      return { ...q, options };
    }));
  };
  const handleChangeOptionPoints = (id, optIndex, value) => {
    // Clamp numeric value between 0 and 10
    const numeric = (() => {
      const n = Number(value);
      if (!Number.isFinite(n)) return 0;
      return Math.max(0, Math.min(10, n));
    })();

    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;

        const options = Array.isArray(q.options)
          ? q.options.map((o, i) => {
            // Normalize option into an object
            const optionObj = typeof o === "object" ? o : { text: String(o || ""), points: 0 };

            if (i === optIndex) {
              return { ...optionObj, points: numeric };
            }

            return optionObj;
          })
          : [];

        return { ...q, options };
      })
    );
  };

  const handleChangeWeightage = (id, value) => {
    const numeric = Math.max(0, Math.min(100, parseInt(value, 10) || 0));
    setQuestions((prev) => {
      const updated = prev.map((q) => (q.id === id ? {
        ...q, scoring_config: {
          ...(q.scoring_config || {}), weightage:
            numeric, type: q.scoring_config?.type === 'must_have' ? 'must_have' : 'weighted'
        }
      } : q));

      // Warn if total exceeds 100 after change (count non-must-have types)
      const total = updated.reduce((sum, q) => {
        const t = q.scoring_config?.type;
        if (t && t !== 'must_have') {
          return sum + Number(q.scoring_config?.weightage || 0);
        }
        return sum;
      }, 0);
      if (total > 100) {
        showToast('warning', `Total weightage is ${Number(total).toFixed(0)}%. It should be 100%.`);
      }

      return updated;
    });
  };
  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setSelectedQuestions((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };
  const addCustomQuestion = (type) => {
    const newId = `q_${Date.now()}`;
    const base = { id: newId, type, question: '', scoring_config: { type: type === 'OPEN_ENDED' ? 'ai_evaluation' : 'weighted', weightage: 0 }, required: false, __source: 'custom' };
    const newQuestion = type === 'OPEN_ENDED' ? base : { ...base, options: [{ text: '', points: 0 }, { text: '', points: 0 }] };
    setQuestions((prev) => [...prev, newQuestion]);
    handleCloseTypeMenu();
    setSelectedQuestions((prev) => ({ ...prev, [newId]: true }));
  };

  // Assessment import handlers
  const openAddFromAssessments = () => {
    setSelectedAssessmentId('');
    setSelectedAssessmentQuestionIds([]);
    setAssessOpen(true);
  };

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
        const newId = `q_${Date.now()}_${nextId}`;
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
      return [...prev, ...clones];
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
  };

  // Auto-adjust weights functionality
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
    } catch (err) {
      const msg = err?.data?.msg || 'Failed to auto-adjust weights';
      showToast('error', msg);
    }
  };
  const { totalWeightagePercent, overflowPercent } = React.useMemo(() => {
    // if (activeTab !== 'ai') return { totalWeightagePercent: 0, overflowPercent: 0 };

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
  }, [questions, selectedQuestions]);

  const [FieldErrors, setFieldErrors] = useState({})

  const { data: companyInfo } = useGetCompanyInfoQuery()
  const handlePreviewClick = () => {
    setShowComponent(!showComponent);
  };

  const onEditModalHandler = (item) => {
    setEditModalOpen(true);
    setEditValue(item);
  };

  const modalHandleClose = () => {
    setEditModalOpen(false);
  };

  // Edit Handler
  const editChangeHandler = (e) => {
    setEditValue({ ...editValue, [e.target.name]: e.target.value });
  };

  const addClickHandler = async () => {
    // setBtnLoader(true);
    const response = await updateAssessmentCategories(editValue);
    if (response.error) {
      showToast('error', response.error.data.message);
    } else {
      showToast('success', response.data.message);
    }
  };

  // Function to check if there are unsaved changes
  const hasUnsavedChanges = () => {
    // Check if form data has changed
    const formDataChanged = JSON.stringify(formData) !== JSON.stringify(initialFormData);

    // Check if questions have changed
    const questionsChanged = JSON.stringify(questions) !== JSON.stringify(initialQuestions);

    // Check if assessment name has changed
    const nameChanged = assesmentName !== initialAssessmentName;

    // Check if category has changed
    const categoryChanged = selectedAssesmentCategory !== initialCategory;

    return formDataChanged || questionsChanged || nameChanged || categoryChanged;
  };

  const handleCancel = () => {
    if (hasUnsavedChanges()) {
      setCancelDialogOpen(true);
    } else {
      navigate(-1);
    }
  };

  const handleCancelConfirm = () => {
    setCancelDialogOpen(false);
    // Navigate back or reset the form
    navigate(-1);
  };

  const handleCancelClose = () => {
    setCancelDialogOpen(false);
  };

 // Block browser refresh/close (default dialog will show)
     useEffect(() => {
       const handleBeforeUnload = (e) => {
         if (hasUnsavedChanges) {
           e.preventDefault();
           e.returnValue = ''; // REQUIRED for Chrome
         }
       };
   
       window.addEventListener('beforeunload', handleBeforeUnload);

      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }, [hasUnsavedChanges]);

  const handleRefreshConfirm = () => {
    setRefreshDialogOpen(false);
    window.location.reload();
  };

  const handleRefreshCancel = () => {
    setRefreshDialogOpen(false);
  };

  const hasFieldError = (fieldName, sectionName) => {
    if (!FieldErrors || typeof FieldErrors !== 'object') {
      return false;
    }
    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    return FieldErrors[sectionName]?.includes(transformedFieldName) || false;
  };

  const updateField = (fieldName, sectionName) => {
    setFieldErrors(prev => {
      if (!prev || !sectionName) return prev || {};

      const sectionErrors = Array.isArray(prev[sectionName]) ? prev[sectionName] : [];
      if (!sectionErrors.includes(fieldName)) return prev;

      const nextSectionErrors = sectionErrors.filter(f => f !== fieldName);
      const next = { ...prev };
      if (nextSectionErrors.length === 0) {
        const { [sectionName]: _, ...rest } = next;
        return rest;
      }
      next[sectionName] = nextSectionErrors;
      return next;
    });
  }

  const handleChangeFormData = (name, value, sectionName = null, key = null) => {
    updateField(name, sectionName)
    const isSpecialField = ["assessment_category"].includes(name);
    setFormData(prev => ({
      ...prev,
      [sectionName]: {
        ...prev[sectionName],
        [name]: isSpecialField
          ? { id: value, name: key }
          : value
      }
    }));
  };

  const required = {}
  if (webformData?.data) {
    webformData.data.forEach((secson) => {
      secson?.form?.forEach((form) => {
        if (form) {
          form?.fields?.forEach((field) => {
            if (field?.required) {
              if (!required[form.name]) {
                required[form.name] = [];
              }
              required[form.name].push(field.name);
            }
          });
        }
      });
    });
  }

  const isValidateSaveAssesment = () => {
    let status = true;
    const Errors = {};

    Object.keys(required).forEach(section => {
      required[section].forEach(field => {
        if (!Errors[section]) {
          Errors[section] = [];
        }
        const value = formData?.[section]?.[field];
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          status = false;
          Errors[section].push(field);
          showToast('error', `Please fill ${field.replace('_', ' ').replace('resume_data', 'resume')}`);
        }
      });
    });

    if (questions.length === 0) {
      showToast('error', 'Please add at least one question!');
      return false;
    }

    const hasInvalidQuestion = questions.some((question) => {
      if (!question?.question || String(question.question).trim() === '') {
        showToast('error', 'Please fill out all The questions');
        return true;
      }
      if (question.type !== 'OPEN_ENDED') {
        const options = Array.isArray(question.options) ? question.options : [];
        if (options.length < 2) {
          showToast('error', 'Each choice question must have at least two options.');
          return true;
        }
        if (options.some((o) => !o || typeof o.text !== 'string' || o.text.trim() === '')) {
          showToast('error', 'Please fill out all options');
          return true;
        }
        if (options.some((o) => !Number.isFinite(Number(o.points)) || Number(o.points) < 0 || Number(o.points) > 10)) {
          showToast('error', 'Points must be numbers between 0 and 10.');
          return true;
        }
        if (!options.some((o) => Number(o.points) > 0)) {
          showToast('error', 'At least one option must have points greater than 0.');
          return true;
        }
      }
      return false;
    });

    if (hasInvalidQuestion) {
      status = false;
    }
    setFieldErrors(Errors)
    return status;
  };

  const onAssesmentSaveClick = async () => {
    await saveAssessment(assesmentName, selectedAssesmentCategory);
  };

  const saveAssessment = async () => {
    if (!isValidateSaveAssesment()) return;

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
      return;
    }
    setAutoAdjustConfirmOpen(true);
  };

  const saveAssessmentData = async () => {
    try {
      if (assessmentEditId) {
        const data = {
          category: selectedCategoryId,
          name: newAssessmentName,
          company: companyInfo?.companies?.id,
          form: questions,
          dynamic_assessment_data: formData
        };
        const result = await updateAssesment({ data, id: assessmentEditId });
        if (result?.error) {
          showToast('error', result?.error?.data?.msg || 'Failed to update assessment');
          return;
        }
        showToast('success', 'Assessment updated successfully');
      } else {
        const result = await addAssesment({
          category: selectedCategoryId,
          name: newAssessmentName,
          dynamic_assessment_data: formData,
          company: companyInfo?.companies?.id,
          form: questions,
        });
        if (result?.error) {
          showToast('error', result.error.data?.msg || 'Failed to create assessment');
          return;
        }
        showToast('success', 'Assessment created successfully');
      }
      setSaveDialogOpen(false);
    } catch (error) {
      console.error('Error saving assessment:', error);
      showToast('error', error.message || 'An unexpected error occurred');
    }
  }

  useEffect(() => {
    setNewAssessmentName(assesmentName || '');
  }, [assesmentName]);
  useEffect(() => {
    setSelectedCategoryId(selectedAssesmentCategory || '');
  }, [selectedAssesmentCategory]);
  useEffect(() => {
    if (assesmentQuestionsData) {
      const category = assesmentQuestionsData.assesment.category;
      const name = assesmentQuestionsData.assesment.name;
      const formDataFromApi = assesmentQuestionsData.assesment.dynamic_assessment_data || {};

      setSelectedAssesmentCategory(category);
      setAssesmentName(name);
      setFormData(formDataFromApi);

      // Load questions from the form (supports both array and object with questions[])
      const incomingForm = assesmentQuestionsData.assesment.form;
      let loadedQuestions = [];
      if (Array.isArray(incomingForm)) {
        loadedQuestions = incomingForm;
      } else if (Array.isArray(incomingForm?.questions)) {
        loadedQuestions = incomingForm.questions;
      }
      setQuestions(loadedQuestions);

      // Set initial state for change tracking
      setInitialFormData(formDataFromApi);
      setInitialQuestions(loadedQuestions);
      setInitialAssessmentName(name);
      setInitialCategory(category);
    }
  }, [assesmentQuestionsData]);

  // On edit, default-select all questions once after they load
  useEffect(() => {
    if (assessmentEditId && !hasInitializedSelectionRef.current && Array.isArray(questions) && questions.length > 0) {
      const map = questions.reduce((acc, q) => {
        acc[q.id] = true;
        return acc;
      }, {});
      setSelectedQuestions(map);
      hasInitializedSelectionRef.current = true;
    }
  }, [assessmentEditId, questions]);
  useEffect(() => {
    if (assessmentEditId) {
      refetch();
    }
  }, [assessmentEditId, refetch]);
  useEffect(() => {
    if (addAssesmentInfo.isSuccess) {
      showToast('success', 'Assesment Saved Sucessfully');
      const assessmentData = addAssesmentInfo?.data?.data;
      const savedAssesmentRecord = Array.isArray(assessmentData)
        ? assessmentData.find((item) => item.name === assesmentName)
        : assessmentData;
      setAssesmentId(savedAssesmentRecord?.id);
      addAssesmentInfo.reset();
      if (isModal) {
        onClose(); // Close the modal
      } else {
        navigate(-1); // Navigate back if not in a modal
      }
    }
    if (addAssesmentInfo.isError) {
      showToast('error', addAssesmentInfo.error?.data?.msg || 'Failed to create assessment');
      addAssesmentInfo.reset();
    }
    if (addAssesmentQuestionsInfo.isSuccess) {
      showToast('success', 'Assesment Question Saved Sucessfully');
      addAssesmentQuestionsInfo.reset();
      navigate("/dashboard/assessments")
    }
    if (addAssesmentQuestionsInfo.isError) {
      showToast('error', addAssesmentQuestionsInfo.error.data.msg);
      addAssesmentQuestionsInfo.reset();
    }
    if (updateAssesmentInfo.isSuccess) {
      showToast('success', 'Assesment update Sucessfully');
      navigate("/dashboard/assessments")
    }
  }, [addAssesmentInfo, addAssesmentQuestionsInfo, assesmentName, updateAssesmentInfo, navigate, isModal, onClose]);

  const getFieldValue = (field, section) => {
    const fieldKey = field.name.toLowerCase().replace(/\s+/g, '_');
    const sectionData = formData[section.name] || {};
    const value = sectionData[fieldKey];

    // For special fields like assessment_category, which might be an object
    if (field.name === "assessment_category" && typeof value === "object" && value !== null) {
      return value.id || '';
    }

    return value || '';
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
  const handleOpenTypeMenu = (e) => setSubmenuAnchorEl(e.currentTarget);
  const handleCloseTypeMenu = () => setSubmenuAnchorEl(null);

  if (isWebformLoading || isAssesmentQuestionsLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: '#fff',
          display: isWeightageBarVisible ? 'none' : 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          borderBottom: '1px solid #eee',
          pt: '76px',
          bgcolor: '#F2F2F2'
        }}
      >
        <Box display="flex" width="77%" alignItems="center" pl="20px" pb="15px" pr={{ md: '1%', lg: '23%', xl: '26%' }}>
          <Typography sx={{ fontWeight: 600, fontSize: 13, mr: 0.5, whiteSpace: 'nowrap' }}>
            Total Match Score Weightage
          </Typography>
          <CustomTooltip text="Total of all selected questions weightage should be 100% for best Match Score results." >
            <InfoOutlined sx={{ fontSize: 18, color: '#1976d2', cursor: 'pointer' }} />
          </CustomTooltip>
          {/* <Typography sx={{ ml: 1, fontWeight: 500, fontSize: 15, minWidth: 38 }}>0%</Typography> */}
          {(() => {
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
              <>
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
              </>
            );
          })()}
        </Box>
      </Box>

      <Container maxWidth={false} sx={{ mt: 2 }}>
        {/* <Grid container spacing={2} sx={{ width: '100%' }}> */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={8} display="flex" alignItems="center" spacing={2}>
            <div
              className="backbutton tt-back"
              onClick={handleCancel}
              style={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                marginLeft: "14%"
              }}
              role="button"
              tabIndex={0}
              aria-label="Go back"
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") handleCancel();
              }}
            >
              <ArrowBack
                sx={{
                  width: "22px",
                  margin: "0px"
                }}
              />
              <Typography
                variant="h5"
                color="textPrimary"
                sx={{
                  backgroundColor: 'transparent !important',
                  // fontSize: "1.5rem",
                }}
              >
                {assessmentEditId ? 'Edit' : 'Create'}  Assessment
              </Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={4} display="flex" justifyContent={{ xs: 'center' }}>
            {isModal && (
              <Grid style={{ marginRight: 5 }}>
                <Button variant="contained" onClick={onClose}>
                  Close
                </Button>
              </Grid>
            )}
          </Grid>
          <Grid style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: "30px" }}>
            <Grid item xs={12} style={{ width: "80%", display: (webformData?.data[0]?.form[0].fields.length > 0) ? "block" : "none" }} >
              <Card variant="outlined" style={{ padding: 20, borderRadius: '16px', display: "flex", justifyContent: "space-between" }}>
                {webformData?.data?.map((form) =>

                  form.form?.map((section) => (
                    <Grid container spacing={2} key={section.name}>
                      {section.fields.map((field, idx) => {
                        if (field.type === "Single Line") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                sx={{ background: 'var(--white, #FFF)' }}
                                autoFocus
                                margin="dense"
                                fullWidth
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                placeholder={field.name}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Pick List") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <Grid item xs={12} display="flex">
                                <Grid item xs={12} style={{ justifyContent: 'right' }}>
                                  <Stack sx={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px' }}>
                                    {field.label}
                                  </Stack>
                                </Grid>
                              </Grid>
                              <Grid container gap={2}>
                                <Grid item xs={12}>
                                  <Autocomplete
                                    options={(() => {
                                      if (field.name.includes("assessment_category") && assesmentCategoryData) {
                                        return [
                                          ...assesmentCategoryData?.data?.map((item) => ({
                                            id: item.id,
                                            label: item.name,
                                            value: item.id
                                          })) || [],
                                          {
                                            id: 'add_new',
                                            label: '+ Add New Category',
                                            value: 'add_new'
                                          }
                                        ];
                                      }
                                      return field.options?.map((option) => ({
                                        id: option,
                                        label: option,
                                        value: option
                                      })) || [];
                                    })()}
                                    getOptionLabel={(option) => option.label || ''}
                                    isOptionEqualToValue={(option, value) => option.value === value}
                                    value={(() => {
                                      const currentValue = getFieldValue(field, section);
                                      if (!currentValue) return null;

                                      const options = (() => {
                                        if (field.name.includes("assessment_category") && assesmentCategoryData) {
                                          return assesmentCategoryData?.data?.map((item) => ({ id: item.id, label: item.name, value: item.id })) || [];
                                        }
                                        return field.options?.map((option) => ({ id: option, label: option, value: option })) || [];
                                      })();

                                      return options.find(option => option.value === currentValue) || null;
                                    })()}
                                    onChange={(event, newValue) => {
                                      if (newValue && newValue.value === 'add_new') {
                                        // Open the modal for creating new category
                                        setIsSelectOpen(true);
                                        // You might also want to open the edit modal with empty values
                                        setEditModalOpen(true);
                                        setEditValue({
                                          id: undefined,
                                          name: '',
                                        });
                                      } else {
                                        const selectedValue = newValue ? newValue.value : '';
                                        const selectedLabel = newValue ? newValue.label : '';
                                        if (field.name.includes("assessment_category")) {
                                          handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), selectedValue, section.name, selectedLabel);
                                        } else {
                                          handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), selectedValue, section.name);
                                        }
                                      }
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        label={field.label}
                                        variant="outlined"
                                        fullWidth
                                        required={field.required}
                                        error={hasFieldError(field.name, section.name)}
                                        helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                      />
                                    )}
                                  />
                                </Grid>
                              </Grid>
                            </Grid>
                          );
                        }
                        if (field.type === "Multi Select") {
                          const currentValues = Array.isArray(formData?.[section.name]?.[field.name])
                            ? formData[section.name][field.name]
                            : [];
                          const options = (field.options || []).map((option) => ({ id: option, label: option, value: option }));
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <Autocomplete
                                multiple
                                options={options}
                                getOptionLabel={(option) => option.label || ''}
                                isOptionEqualToValue={(option, value) => option.value === value}
                                value={options.filter((opt) => currentValues.includes(opt.value))}
                                onChange={(event, newValue) => {
                                  const values = newValue.map(item => item.value);
                                  handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), values, section.name);
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label={field.label}
                                    variant="outlined"
                                    margin="dense"
                                    fullWidth
                                    required={field.required}
                                    error={hasFieldError(field.name, section.name)}
                                    helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                  />
                                )}
                                sx={{ width: '100%' }}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "URL") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                margin="dense"
                                type="url"
                                fullWidth
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                placeholder={field.name}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Email") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                margin="dense"
                                type="email"
                                fullWidth
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                placeholder={field.name}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Phone") {
                          return (
                            <Grid item xs={12} sm={5} md={5.8} key={`${section.name}-field-${idx}`}>
                              <FormControl variant="outlined" sx={{ width: '90%' }}>
                                <InputLabel
                                  shrink
                                  sx={{ width: '100%' }}
                                >
                                  {field.label}
                                </InputLabel>
                                <PhoneInput
                                  country={'in'}
                                  onChange={(phone) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), phone, section.name)}
                                  inputStyle={{
                                    width: '100%',
                                    height: '32px',
                                    fontSize: '16px',
                                    borderTop: 'none',
                                    borderLeft: 'none',
                                    borderRight: 'none',
                                    borderBottom: hasFieldError(field.name, section.name) ? '2px solid #d32f2f' : '1px solid rgba(0, 0, 0, 0.42)',
                                    borderRadius: '0',
                                    backgroundColor: 'transparent',
                                  }}
                                  buttonStyle={{
                                    border: 'none',
                                    backgroundColor: 'transparent',
                                    padding: '0',
                                    borderRadius: '0'
                                  }}
                                  dropdownStyle={{
                                    width: '300px'
                                  }}
                                  containerStyle={{
                                    marginTop: '16px'
                                  }}
                                  searchPlaceholder="Search country..."
                                  placeholder={field.placeholder}
                                  specialLabel=""
                                  inputProps={{
                                    required: field.required,
                                    onBlur: () => handleFieldTouch(field.name.toLowerCase().replace(/\s+/g, '_'))
                                  }}
                                  value={formData?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                                />
                                {hasFieldError(field.name, section.name) && (
                                  <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1 }}>
                                    {field.label} is required
                                  </Typography>
                                )}
                              </FormControl>
                            </Grid>
                          )
                        }
                        if (field.type === "Date") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                margin="dense"
                                type="date"
                                fullWidth
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                InputLabelProps={{ shrink: true }}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Number" || field.type === "Percent") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                margin="dense"
                                type="number"
                                fullWidth
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                placeholder={field.name}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Currency" || field.type === "Lookup" || field.type === "Formula") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                margin="dense"
                                fullWidth
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                placeholder={field.name}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Checkbox") {
                          const checked = Boolean(formData?.[section.name]?.[field.name]);
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={checked}
                                    onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.checked, section.name)}
                                  />
                                }
                                label={field.label}
                              />
                              {hasFieldError(field.name, section.name) && (
                                <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1, display: 'block' }}>
                                  {field.label} is required
                                </Typography>
                              )}
                            </Grid>
                          );
                        }
                        if (field.type === "Description") {
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <TextField
                                margin="dense"
                                fullWidth
                                multiline
                                minRows={3}
                                name={field.name}
                                value={formData?.[section.name]?.[field.name] || ''}
                                placeholder={field.name}
                                onChange={(e) => handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                                required={field.required}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              />
                            </Grid>
                          );
                        }
                        if (field.type === "Tags") {
                          const currentValues = Array.isArray(formData?.[section.name]?.[field.name])
                            ? formData[section.name][field.name]
                            : [];
                          const options = (field.options || []).map((option) => ({ id: option, label: option, value: option }));
                          return (
                            <Grid item xs={12} sm={6} key={`${section.name}-field-${idx}`}>
                              <InputLabel sx={{ textAlign: 'start', color: '#000' }}>{field.label}</InputLabel>
                              <Autocomplete
                                multiple
                                freeSolo
                                options={options}
                                getOptionLabel={(option) => option.label || ''}
                                value={currentValues.map(v => ({ id: v, label: v, value: v }))}
                                onChange={(event, newValue) => {
                                  const values = newValue.map(item => (typeof item === 'string' ? item : item.value));
                                  handleChangeFormData(field.name.toLowerCase().replace(/\s+/g, '_'), values, section.name);
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label={field.label}
                                    variant="outlined"
                                    margin="dense"
                                    fullWidth
                                    required={field.required}
                                    error={hasFieldError(field.name, section.name)}
                                    helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                  />
                                )}
                                sx={{ width: '100%' }}
                              />
                            </Grid>
                          );
                        }
                        return null;
                      })}
                    </Grid>
                  ))
                )}
              </Card>
            </Grid>
            {/* </div> */}
            <Box sx={{ position: 'relative', opacity: 1, borderRadius: '10px 10px 0 0', marginBottom: "48px", background: '#f9fafb', width: "80%" }}>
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
                        <MenuItem onClick={() => { addCustomQuestion('MULTIPLE_CHOICE_MULTI'); setSubmenuAnchorEl(null); setAnchorEl(null); }} sx={{ cursor: 'pointer' }}>
                          <ListItemText primary="Multi Choice Question" />
                        </MenuItem>
                        <MenuItem onClick={() => { addCustomQuestion('MULTIPLE_CHOICE_SINGLE'); setSubmenuAnchorEl(null); setAnchorEl(null); }} sx={{ cursor: 'pointer' }}>
                          <ListItemText primary="Single Choice Question" />
                        </MenuItem>
                        <MenuItem onClick={() => { addCustomQuestion('OPEN_ENDED'); setSubmenuAnchorEl(null); setAnchorEl(null); }} sx={{ cursor: 'pointer' }}>
                          <ListItemText primary="Open Text Question" />
                        </MenuItem>
                      </Menu>
                    </div>
                  </Stack>


                  <Paper ref={weightageBarRef} variant="outlined" sx={{ mb: 2, p: 1.5, background: '#F8FAFF', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: "wrap", gap: 1.5 }}>
                      <Typography sx={{ fontWeight: 600, fontSize: 13, mr: 0.5, whiteSpace: 'nowrap' }}>Total Match Score Weightage</Typography>
                      <CustomTooltip text="Total of all selected questions weightage should be 100% for best Match Score results." >
                        <InfoOutlined sx={{ fontSize: 18, color: '#1976d2', cursor: 'pointer' }} />
                      </CustomTooltip>
                      {/* <Typography sx={{ ml: 1, fontWeight: 500, fontSize: 15, minWidth: 38 }}>0%</Typography> */}
                      {(() => {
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
                          <>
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
                          </>
                        );
                      })()}
                    </Box>
                  </Paper>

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
            </Box>
          </Grid>
        </Grid>
        <Grid sx={{ width: '100%', display: "flex", justifyContent: "center" }}>

          <Grid item xs={12} style={{ width: "80%", display: "flex", justifyContent: "flex-end", marginBottom: "20px" }} >
            <Button
              variant="contained"
              onClick={saveAssessment}
              size={isMobile ? "small" : "medium"}
              minWidth={"100px"}
              sx={{
                fontSize: isMobile ? '0.75rem' : '0.875rem',
                padding: isMobile ? '6px 12px' : '8px 16px',
                marginRight: '5px',

              }}
            >
              {assessmentEditId ? "Update" : "Save"}
            </Button>
            {/* <Button variant="contained" onClick={onAssesmentSaveClick}>
                  Save
                </Button> */}
          </Grid>
        </Grid>
        <Dialog open={saveDialogOpen} onClose={handleCloseSaveDialog} fullWidth maxWidth="sm">
          <DialogTitle> {assessmentEditId ? "Update" : "Save"} Assessment</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              // size="small"
              label="Assessment Name"
              value={newAssessmentName}
              onChange={(e) => setNewAssessmentName(e.target.value)}
              margin="normal"
              placeholder="Enter assessment name"
            />
            <FormControl fullWidth size="small" sx={{ mt: 1, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}>
              <InputLabel id="assess-cat-label">Assessment Category</InputLabel>
              <MUISelect
                labelId="assess-cat-label"
                label="Assessment Category"
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                size="medium"
              >
                {((assesmentCategoriesData?.data) || assesmentCategoriesData || []).map((c) => (
                  <MenuItem key={c.id || c._id || c.uuid || c.name} value={c.id || c._id || c.uuid || c.name}>{c.name || c.label}</MenuItem>
                ))}
              </MUISelect>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseSaveDialog} disabled={addAssesmentInfo.isLoading}>Cancel</Button>
            <Button onClick={saveAssessmentData} variant="contained" disabled={addAssesmentInfo.isLoading}>
              {addAssesmentInfo.isLoading ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>

        <CandidateSettingModal
          open={editmodalOpen}
          handleClose={modalHandleClose}
          label="Edit Category Name"
          type="Edit"
          textboxlabel="Edit Category"
          id="editCategoryName"
          value={editValue.name}
          name="Edit"
          onChange={editChangeHandler}
          addClickHandler={addClickHandler}
          loadingbtn={btnLoader}
        />
        <ConfirmationDialog
          open={cancelDialogOpen}
          onClose={handleCancelClose}
          title="Cancel Assessment Creation"
          message="Do you want to cancel? All data will be lost."
          onConfirm={handleCancelConfirm}
        />
        <ConfirmationDialog
          open={refreshDialogOpen}
          onClose={handleRefreshCancel}
          title="Refresh Page"
          message="You have unsaved changes. Are you sure you want to refresh? All data will be lost."
          onConfirm={handleRefreshConfirm}
        />

        {/* Weightage Validation Dialogs */}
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
            <Button onClick={() => setAutoAdjustConfirmOpen(false)} disabled={addAssesmentInfo.isLoading}>Cancel</Button>
            <Button variant="contained" onClick={() => {
              setAutoAdjustConfirmOpen(false);
              setJustAutoAdjusted(false);
              setSaveDialogOpen(false); // force close in case already open
              setTimeout(() => { setSaveDialogOpen(true) }, 0); // always open after confirm
            }}>OK</Button>
          </DialogActions>
        </Dialog>

        {/* Assessment Import Dialog */}
        <Dialog fullWidth maxWidth="md" open={assessOpen} onClose={() => setAssessOpen(false)} scroll="paper" fullScreen={isMobile}>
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
                  const name = a?.dynamic_assessment_data?.Assessment?.name || a?.name || a?.title || a?.label || String(selected);
                  return name;
                }}
              >
                <MenuItem value=""><span style={{ color: 'rgba(0,0,0,0.6)' }}>Select assessment</span></MenuItem>
                {normalizeAssessments().map((a) => {
                  const id = a.id || a._id || a.uuid || a.assessment_id || a.slug || a.name;
                  const name = a?.dynamic_assessment_data?.Assessment?.name || a.name || a.title || a.label || `Assessment ${id}`;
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
            <Button variant="contained" onClick={() => { handleAddSelectedQuestions(); setAnchorEl(null); }} disabled={!selectedAssessmentId || selectedAssessmentQuestionIds.length === 0}>Add Questions</Button>
          </DialogActions>
        </Dialog>

      </Container>

    </>
  );
};

export default CreateAssessment;
