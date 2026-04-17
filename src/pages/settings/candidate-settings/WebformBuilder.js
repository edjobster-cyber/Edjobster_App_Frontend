import React, { useState, useEffect, useRef } from "react";
import ReactQuill from 'react-quill';
import {
  Box,
  Button,
  Typography,
  IconButton,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  Chip,
  Grid,
  useMediaQuery,
  Container,
  Card,
} from "@mui/material";
import {
  Add, Delete, Edit, Visibility, VisibilityOff, DragHandle,
  TextFields, Email, Phone, CalendarToday, Numbers,
  CheckBox, List, AttachMoney, Percent, Link, Search,
  Functions, Person, Badge
} from "@mui/icons-material";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { ThemeProvider, createTheme } from '@mui/material/styles';
// import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { useAddWebformFieldsMutation, useGetWebformDetailsQuery, useUpdateWebformFieldsMutation } from "../../../redux/services/settings/FieldServices";
import { useGetModulesCompanyDetailsQuery } from "../../../redux/services/settings/ModuleService";
import { showToast } from "../../../utils/toast";


const FIELD_TYPE = "FIELD";
const SECTION_TYPE = "SECTION";

const theme = createTheme();

const WebformBuilder = () => {
  const navigate = useNavigate();
  const [sections, setSections] = useState([]);
  const [formNameInput, setFormNameInput] = useState('');
  const [editingField, setEditingField] = useState(null);
  const [currentSection, setCurrentSection] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [addWebfromFields] = useAddWebformFieldsMutation();
  const [updateWebformFields] = useUpdateWebformFieldsMutation();
  const isMobile = useMediaQuery('(max-width:425px)');
  const [fieldErrors, setFieldErrors] = useState({
    label: false,
    name: false,
    type: false
  });
  const [editFormData, setEditFormData] = useState({
    label: '',
    name: '',
    placeholder: '',
    type: '',
    required: false,
    options: []
  });
  const [editingSectionName, setEditingSectionName] = useState(null);
  const [sectionNameEdit, setSectionNameEdit] = useState('');
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);
  const [usedFields, setUsedFields] = useState(new Set());
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const processWebformData = (data) => {
    if (!data?.data?.form) return {};

    const categorizedFields = {};

    data.data.form.forEach(section => {
      if (section.fields && section.fields.length > 0) {
        categorizedFields[section.id] = {
          name: section.name,
          label: section.label,
          fields: section.fields.map(field => ({
            type: field.type,
            label: field.label,
            name: field.name,
            placeholder: field.placeholder,
            required: field.required,
            options: field.options || []
          }))
        };
      }
    });

    return categorizedFields;
  };

  const { id } = useParams();
  const { data: ModuleData, refetch: ModuleDataRefetch } = useGetModulesCompanyDetailsQuery();
  const { data: webformData, refetch: webformDataRefetch } = useGetWebformDetailsQuery(id);

  useEffect(() => {
    webformDataRefetch();
  }, [webformData]);

  const standardFieldTypes = ModuleData ? processWebformData(ModuleData) : {};

  useEffect(() => {
    ModuleDataRefetch();
  }, []);

  useEffect(() => {
    if (id && webformData?.data) {
      setIsUpdateMode(true);
      setFormNameInput(webformData.data.name || '');

      // Transform the webform data into sections format
      if (webformData.data.form) {
        setSections(webformData.data.form.map(section => ({
          id: section.id,
          name: section.name,
          label: section.label,
          fields: section.fields.map(field => ({
            id: field.id || Date.now(),
            type: field.type,
            name: field.name,
            label: field.label,
            placeholder: field.placeholder || '',
            required: field.required || false,
            options: field.options || []
          }))
        })));

        // Update usedFields set
        const used = new Set();
        webformData.data.form.forEach(section => {
          section.fields.forEach(field => {
            used.add(`${section.id}-${field.label}`);
          });
        });
        setUsedFields(used);
      }
    }
  }, [id, webformData]);

  useEffect(() => {
    if (editingField && currentSection) {
      const currentField = sections
        .find(sec => sec.id === currentSection)
        ?.fields.find(field => field.id === editingField);

      if (currentField) {
        setEditFormData({
          label: currentField.label || '',
          placeholder: currentField.placeholder || '',
          type: currentField.type || '',
          required: currentField.required || false,
          options: currentField.options || [],
          name: currentField.name || "",
        });
      }
    }
  }, [editingField, currentSection, sections]);

  useEffect(() => {
    // Filter out sections with no fields
    const nonEmptySections = sections.filter(section => section.fields.length > 0);

    // Only update if we actually removed any sections
    if (nonEmptySections.length !== sections.length) {
      setSections(nonEmptySections);
    }
  }, [sections]);

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, type } = result;

    // Handle section reordering
    if (type === SECTION_TYPE) {
      const newSections = [...sections];
      const [removed] = newSections.splice(source.index, 1);
      newSections.splice(destination.index, 0, removed);
      setSections(newSections);
      return;
    }

    // Handle field dragging
    if (type === FIELD_TYPE) {
      // Dragging from standard fields
      if (source.droppableId === "standard-fields") {
        const draggedId = result.draggableId;
        const [sectionId, fieldLabel] = draggedId.split('-');
        const fieldConfig = standardFieldTypes[sectionId].fields.find(f => f.label === fieldLabel);

        if (!fieldConfig) return;

        // Add field to used fields set
        setUsedFields(prev => new Set([...prev, draggedId]));

        const newField = {
          id: Date.now(),
          type: fieldConfig.type,
          name: fieldConfig.name || fieldConfig.type.toLowerCase().replace(/\s+/g, '_'),
          label: fieldConfig.label,
          placeholder: fieldConfig.placeholder || '',
          required: fieldConfig.required || false,
          options: fieldConfig.options || []
        };

        // Find existing section by ID
        const categorySection = sections.find(section => section.id === parseInt(sectionId, 10));

        if (categorySection) {
          // Add to existing section
          setSections(prevSections =>
            prevSections.map(section =>
              section.id === parseInt(sectionId, 10)
                ? { ...section, fields: [...section.fields, newField] }
                : section
            )
          );
        } else {
          // Create new section with the provided ID and name
          const sectionData = standardFieldTypes[sectionId];
          const newSection = {
            id: parseInt(sectionId, 10),
            name: sectionData.name,
            label: sectionData.label,
            fields: [newField]
          };
          setSections(prevSections => [...prevSections, newSection]);
        }
      }
      // Reordering within or between sections
      else {
        const sourceSectionId = parseInt(source.droppableId.split("-")[1], 10);
        const destSectionId = parseInt(destination.droppableId.split("-")[1], 10);

        setSections(prevSections => {
          const newSections = [...prevSections];
          const sourceSection = newSections.find(s => s.id === sourceSectionId);
          const destSection = newSections.find(s => s.id === destSectionId);

          if (!sourceSection || !destSection) return prevSections;

          const [movedField] = sourceSection.fields.splice(source.index, 1);
          destSection.fields.splice(destination.index, 0, movedField);

          return newSections;
        });
      }
    }
  };

  // const addField = (sectionId, fieldConfig) => {
  //   const newField = {
  //     id: Date.now(),
  //     type: fieldConfig.type,
  //     name: fieldConfig.name || fieldConfig.type.toLowerCase().replace(/\s+/g, '_'),
  //     label: fieldConfig.type,
  //     ...fieldConfig.defaultConfig
  //   };

  //   if (fieldConfig.type === "Pick List") {
  //     newField.options = ["Option 1", "Option 2"];
  //   }

  //   setSections(
  //     sections.map((sec) =>
  //       sec.id === sectionId
  //         ? { ...sec, fields: [...sec.fields, newField] }
  //         : sec
  //     )
  //   );
  // };

  const updateField = (updatedField) => {
    setSections(
      sections.map((sec) =>
        sec.id === currentSection
          ? {
            ...sec,
            fields: sec.fields.map((field) =>
              field.id === editingField ? { ...field, ...updatedField } : field
            ),
          }
          : sec
      )
    );
    setEditingField(null);
    setCurrentSection(null);
  };

  const handleFieldRemoval = (sectionId, fieldId, fieldType, category) => {
    // Remove field from used fields set
    setUsedFields(prev => {
      const newSet = new Set(prev);
      // Find the field in the sections to get its label
      const section = sections.find(sec => sec.id === sectionId);
      const field = section?.fields.find(f => f.id === fieldId);
      if (field) {
        newSet.delete(`${sectionId}-${field.label}`);
      }
      return newSet;
    });

    // Delete field from section
    setSections(prevSections =>
      prevSections.map(sec =>
        sec.id === sectionId
          ? {
            ...sec,
            fields: sec.fields.filter((field) => field.id !== fieldId),
          }
          : sec
      )
    );
  };

  const startEditingSectionName = (sectionId, currentName) => {
    setEditingSectionName(sectionId);
    setSectionNameEdit(currentName);
  };

  const saveSectionName = (sectionId) => {
    if (sectionNameEdit.trim()) {
      // Get the old section name before updating
      const oldSection = sections.find(sec => sec.id === sectionId);
      const oldSectionName = oldSection?.label;

      // Update usedFields with new section name
      if (oldSectionName && oldSectionName !== sectionNameEdit) {
        setUsedFields(prev => {
          const newSet = new Set();
          prev.forEach(key => {
            // If the key starts with the old section name, update it with new name
            if (key.startsWith(`${sectionId}-`)) {
              const fieldLabel = key.split('-')[1];
              newSet.add(`${sectionId}-${fieldLabel}`);
            } else {
              newSet.add(key);
            }
          });
          return newSet;
        });
      }

      // Update section name
      setSections(
        sections.map((sec) =>
          sec.id === sectionId ? { ...sec, label: sectionNameEdit } : sec
        )
      );
    }
    setEditingSectionName(null);
    setSectionNameEdit('');
  };

  const quillRef = useRef(null);
  const modules = {
    toolbar: [
      [{ 'font': ['serif', 'sans-serif', 'monospace'] }], // Add more font options
      [{ 'size': ['small', false, 'large', 'huge'] }], // Add more size options if needed
      ['bold', 'italic', 'underline', 'strike'], // Add 'strike' for strikethrough
      [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }], // Add indent options
      [{ 'align': [] }], // Keep align options
      [{ 'color': [] }, { 'background': [] }], // Keep color and background options
      ['link'], // Add link, image, and video options
      ['clean'] // Keep clean option
    ]
  };
  const formats = [
    'font',
    'size',
    'bold', 'italic', 'underline', 'strike', // Add 'strike' for strikethrough
    'list', 'bullet', 'indent', // Add 'indent' for indentation
    'align',
    'color', 'background',
    'link'// Add 'link', 'image', 'video' for additional features
  ];

  const renderFieldInput = (field, sectionId) => {
    const commonProps = {
      label: field.label,
      placeholder: field.placeholder,
      required: field.required,
      value: formValues[`${sectionId}-${field.id}`] || "",
      onChange: (e) => handleInputChange(sectionId, field.id, e.target.value),
      sx: { width: '80%' },
    };

    if (previewMode) {
      switch (field.type) {
        case "Single Line":
          return <TextField {...commonProps} variant="standard" />;
        case "Multi-Line":
          return <TextField {...commonProps} variant="standard" multiline rows={4} />;
        case "Email":
          return <TextField {...commonProps} variant="standard" type="email" />;
        case "Phone":
          return <TextField {...commonProps} variant="standard" type="tel" />;
        case "Date":
          return <TextField {...commonProps} variant="standard" type="date" InputLabelProps={{ shrink: true }} />;
        case "Number":
          return <TextField {...commonProps} variant="standard" type="number" />;
        case "Checkbox":
          return (
            <FormControlLabel
              variant="standard"
              control={<Checkbox checked={!!formValues[`${sectionId}-${field.id}`]} />}
              label={field.label}
              onChange={(e) => handleInputChange(sectionId, field.id, e.target.checked)}
            />
          );
        case "Pick List":
          return (
            <FormControl fullWidth sx={{ width: "80%" }} variant="standard" >
              <InputLabel>{field.label}</InputLabel>
              <Select
                label={field.label}
                value={formValues[`${sectionId}-${field.id}`] || ""}
                onChange={(e) => handleInputChange(sectionId, field.id, e.target.value)}
              >
                {field.options?.map((option, i) => (
                  <MenuItem key={i} value={option}>{option}</MenuItem>
                ))}
              </Select>
            </FormControl>
          );
        case "Description":
          return (
            <Grid item xs={12}>
              <InputLabel id="demo-simple-select-standard-label" sx={{ mt: 2 }}>{field.label}</InputLabel>
              <Box sx={{ minHeight: '400px', height: 'auto' }}>

                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  style={{
                    width: '100%',
                    minHeight: '20em',
                    // overflowY: 'auto', 
                  }}
                  modules={modules}
                  formats={formats}
                  label={field.label}
                  value={formValues[`${sectionId}-${field.id}`] || []}
                  onChange={(selectedIds) => handleInputChange(sectionId, field.id, selectedIds)}
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: '14px' }}>
                  {/* Character C ount: {formValues[`${sectionId}-${field.id}`].length || 0}/9999 */}
                </div>
              </Box>
            </Grid>
          );
        default:
          return <TextField {...commonProps} variant="standard" />;
      }
    } else {
      return (
        <TextField
          fullWidth
          label={field.label}
          placeholder={field.placeholder}
          sx={{ width: '100%' }}
          disabled
        />
      );
    }
  };

  const handleFieldClick = (sectionId, fieldConfig) => {
    const newField = {
      id: Date.now(),
      type: fieldConfig.type,
      name: fieldConfig.name,
      label: fieldConfig.label,
      placeholder: fieldConfig.placeholder || '',
      required: fieldConfig.required || false,
      options: fieldConfig.options || []
    };

    // Add field to used fields set
    setUsedFields(prev => new Set([...prev, `${sectionId}-${fieldConfig.label}`]));

    // Find existing section by ID
    const categorySection = sections.find(section => section.id === parseInt(sectionId, 10));

    if (categorySection) {
      // Add to existing section
      setSections(prevSections =>
        prevSections.map(section =>
          section.id === parseInt(sectionId, 10)
            ? { ...section, fields: [...section.fields, newField] }
            : section
        )
      );
    } else {
      // Create new section with the provided ID and name
      const sectionData = standardFieldTypes[sectionId];
      const newSection = {
        id: parseInt(sectionId, 10),
        name: sectionData.name,
        label: sectionData.label,
        fields: [newField]
      };
      setSections(prevSections => [...prevSections, newSection]);
    }
  };

  const renderSidebar = () => (
    <Box sx={{
      width: "18%",
      borderRight: "1px solid #ccc",
      p: 2,
      position: 'fixed',
      height: 'calc(65vh - 55px)', // Adjust based on your header height
      overflowY: 'auto',
      // top: 64, // Adjust based on your header height
      // left: 0
      border: "1px solid #ccc",
      borderRadius: 1,                    // ← optional rounding
      bgcolor: "background.paper",
    }}>
      <Typography
        variant="h6"
        sx={{
          position: "sticky",
          top: 0,
          backgroundColor: "#fff",   // match your sidebar’s bg
          zIndex: 2,
          py: 1,
          mb: 1,
        }}
      >
        Standard Fields
      </Typography>
      <Box
        sx={{
          height: "calc(100% - 56px)",  // 56px ≃ height of the Typography above
          overflowY: "auto",
        }}
      >
        <Droppable droppableId="standard-fields" type={FIELD_TYPE}>
          {(provided) => (
            <Box
              ref={provided.innerRef}
              {...provided.droppableProps}
              sx={{
                minHeight: '100px',
                backgroundColor: '#fff',
                borderRadius: 1,
                p: 1
              }}
            >
              {Object.entries(standardFieldTypes).map(([sectionId, sectionData]) => {
                // Filter out used fields for this section
                const availableFields = sectionData.fields.filter(
                  field => !usedFields.has(`${sectionId}-${field.label}`) && field.name !== "job"
                );

                // Only show section if it has available fields
                if (availableFields.length === 0) return null;

                return (
                  <Box key={sectionId}>
                    <Typography variant="subtitle2" component="h4" gutterBottom sx={{ mt: 2, mb: 1, fontWeight: 600 }}>{sectionData.name}</Typography>
                    {availableFields.map((fieldConfig, index) => (
                      <Draggable
                        key={`${sectionId}-${fieldConfig.label}`}
                        draggableId={`${sectionId}-${fieldConfig.label}`}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <Box
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => handleFieldClick(sectionId, fieldConfig)}
                            sx={{
                              p: 1.5,
                              border: "1px solid #e0e0e0",
                              borderRadius: 1,
                              my: 1,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              backgroundColor: snapshot.isDragging ? '#f0f0f0' : '#fff',
                              '&:hover': {
                                backgroundColor: '#f5f5f5'
                              }
                            }}
                          >
                            {getFieldIcon(fieldConfig.type)}
                            <Typography sx={{ ml: 1.5 }}>{fieldConfig.label}</Typography>
                          </Box>
                        )}
                      </Draggable>
                    ))}
                  </Box>
                );
              })}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </Box>
    </Box>
  );

  const getFieldIcon = (type) => {
    switch (type) {
      case "First Name":
      case "Last Name":
        return <Person sx={{ color: '#555' }} />;
      case "Email":
        return <Email sx={{ color: '#555' }} />;
      case "Phone":
        return <Phone sx={{ color: '#555' }} />;
      case "Date":
        return <CalendarToday sx={{ color: '#555' }} />;
      case "Number":
        return <Numbers sx={{ color: '#555' }} />;
      case "Checkbox":
        return <CheckBox sx={{ color: '#555' }} />;
      case "Pick List":
        return <List sx={{ color: '#555' }} />;
      case "Description":
        return <TextFields sx={{ color: '#555' }} />;
      default:
        return <TextFields sx={{ color: '#555' }} />;
    }
  };

  const handleInputChange = (sectionId, fieldId, value) => {
    setFormValues({
      ...formValues,
      [`${sectionId}-${fieldId}`]: value
    });
  };

  const validateField = () => {
    const newErrors = {
      label: !editFormData.label.trim(),
      name: !editFormData.name.trim() || !/^[a-z0-9_]+$/.test(editFormData.name),
      type: !editFormData.type
    };
    setFieldErrors(newErrors);
    return !newErrors.label && !newErrors.name && !newErrors.type;
  };

  const handleSave = (e) => {
    e.preventDefault();
    const isValid = validateField();

    if (isValid) {
      updateField({
        label: editFormData.label,
        placeholder: editFormData.placeholder,
        name: editFormData.name,
        type: editFormData.type,
        required: editFormData.required,
        options: editFormData.options
      });
      setEditingField(null);
      setCurrentSection(null);
      setFieldErrors({ label: false, name: false, type: false });
    }
  };

  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddOption = () => {
    setEditFormData(prev => ({
      ...prev,
      options: [...prev.options, `Option ${prev.options.length + 1}`]
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...editFormData.options];
    newOptions[index] = value;
    setEditFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleRemoveOption = (index) => {
    const newOptions = [...editFormData.options];
    newOptions.splice(index, 1);
    setEditFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleSaveForm = async () => {
    const globalUser = JSON.parse(localStorage.getItem("globalUser"));
    const formData = {
      company: globalUser.company.id,
      name: formNameInput || "Sample Form",
      form: sections,
      module_type: "C",
      module_id: ModuleData?.data?.id
    };

    try {
      if (isUpdateMode) {
        const response = await updateWebformFields({ id, ...formData }).unwrap();
        console.log(response);
        
        if (response?.msg) {
          showToast('success', response?.data?.message || 'Webform saved successfully!');
          // Navigate after successful update
          navigate('/dashboard/candidate-settings/webforms');
        } else {
          showToast('error', response?.error?.data?.message || 'Error updating form. Please try again.')
        }
      } else {
        const response = await addWebfromFields(formData).unwrap();
        if (response?.success) {
          showToast('success', response?.data?.message || 'Form created successfully!');
          // Navigate to the edit page with the new form ID after successful creation
          if (response?.data?.id) {
            navigate(`/dashboard/candidate-settings/webforms/edit/${response.data.id}`);
            setIsNameModalOpen(false);
          } else {
            // Fallback navigation if no ID is returned
            navigate('/dashboard/candidate-settings/webforms');
          }
        } else {
          showToast('error', response?.error?.data?.message || 'Error creating form. Please try again.')
        }
      }
    } catch (error) {
      console.error('Error saving form:', error);
      showToast('error', error?.data?.message || 'Error saving form. Please try again.');
    }
  };

  const navigateCancel = () => {
    navigate('/dashboard/candidate-settings/webforms');
  };

  // Update the page title based on mode
  const pageTitle = isUpdateMode ? "Update Webform" : "Create Webform";
const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial;
  return (
    <>
      <Container
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: `${isTrial ? "30px" : "0px"}`
        }}
      >
        <div className="backbutton tt-back" style={{ display: 'flex' }}>
          <ArrowBackIosIcon
            onClick={navigateCancel}
            sx={{
              cursor: 'pointer',
            }}
          />
        </div>
        <h1>{pageTitle}</h1>
      </Container>

      <Card
        sx={{ height: '70vh', overflowY: 'auto' }}
      >
        <ThemeProvider theme={theme}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Box sx={{ display: "flex", flexDirection: "column", p: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                <Button
                  variant="contained"
                  color={previewMode ? "secondary" : "primary"}
                  onClick={() => setPreviewMode(!previewMode)}
                  startIcon={previewMode ? <VisibilityOff /> : <Visibility />}
                >
                  {previewMode ? "Exit Preview" : "Preview"}
                </Button>
              </Box>

              <Box sx={{ display: "flex" }}>
                {!previewMode && renderSidebar()}

                <Box sx={{ width: previewMode ? "100%" : "75%", p: 2, ml: previewMode ? 0 : "25%" }}>
                  <Droppable droppableId="sections" type={SECTION_TYPE}>
                    {(provided) => (
                      <Box ref={provided.innerRef} {...provided.droppableProps}>
                        {sections.map((section, sectionIndex) => (
                          <Draggable
                            key={section.id}
                            draggableId={`section-${section.id}`}
                            index={sectionIndex}
                            isDragDisabled={previewMode}
                          >
                            {(provided) => (
                              <Box
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                sx={{ mt: 3 }}
                              >
                                <Box
                                  sx={{
                                    p: 2,
                                    border: "1px solid #ccc",
                                    backgroundColor: '#f9f9f9'
                                  }}
                                >
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      mb: 1
                                    }}
                                  >
                                    {!previewMode ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Box {...provided.dragHandleProps}>
                                          <DragHandle sx={{ cursor: 'move', mr: 1 }} />
                                        </Box>
                                        {editingSectionName === section.id ? (
                                          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                                            <TextField
                                              value={sectionNameEdit}
                                              onChange={(e) => setSectionNameEdit(e.target.value)}
                                              size="small"
                                              sx={{ flexGrow: 1 }}
                                              autoFocus
                                              onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                  saveSectionName(section.id);
                                                }
                                              }}
                                            />
                                            <IconButton
                                              onClick={() => saveSectionName(section.id)}
                                              color="primary"
                                              size="small"
                                            >
                                              <Edit fontSize="small" />
                                            </IconButton>
                                          </Box>
                                        ) : (
                                          <Typography
                                            variant="h6"
                                            sx={{ flexGrow: 1 }}
                                            onClick={() => startEditingSectionName(section.id, section.label)}
                                          >
                                            {section.label}
                                          </Typography>
                                        )}
                                      </Box>
                                    ) : (
                                      <Typography variant="h6" sx={{ flexGrow: 1 }}>
                                        {section.label}
                                      </Typography>
                                    )}
                                  </Box>
                                  <Divider sx={{ mb: 2 }} />

                                  <Droppable droppableId={`section-${section.id}`} type={FIELD_TYPE}>
                                    {(provided) => (
                                      <Box
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        sx={{
                                          minHeight: 50,
                                          backgroundColor: '#fff',
                                          borderRadius: 1,
                                          p: 1
                                        }}
                                      >
                                        <Grid container spacing={2.5}>
                                          {section.fields.map((field, fieldIndex) => (
                                            <Draggable
                                              key={field.id}
                                              draggableId={field.id.toString()}
                                              index={fieldIndex}
                                              isDragDisabled={previewMode}
                                            >
                                              {(provided) => (
                                                <Grid item xs={12} md={previewMode ? 6 : 12}>
                                                  <Box
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    sx={{
                                                      mb: 2,
                                                      display: 'flex',
                                                      alignItems: 'center',
                                                      gap: 1,
                                                      justifyContent: "center"
                                                    }}
                                                  >
                                                    {!previewMode && (
                                                      <Box {...provided.dragHandleProps}>
                                                        <DragHandle sx={{ cursor: 'move' }} />
                                                      </Box>
                                                    )}

                                                    {renderFieldInput(field, section.id)}

                                                    {!previewMode && (
                                                      <>
                                                        <IconButton
                                                          onClick={() => {
                                                            setEditingField(field.id);
                                                            setCurrentSection(section.id);
                                                          }}
                                                        >
                                                          <Edit />
                                                        </IconButton>
                                                        <IconButton
                                                          onClick={() => handleFieldRemoval(section.id, field.id, field.type, section.name)}
                                                          color="error"
                                                        >
                                                          <Delete />
                                                        </IconButton>
                                                      </>
                                                    )}
                                                  </Box>
                                                </Grid>
                                              )}
                                            </Draggable>
                                          ))}
                                        </Grid>
                                        {provided.placeholder}
                                      </Box>
                                    )}
                                  </Droppable>
                                </Box>
                              </Box>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </Box>
                    )}
                  </Droppable>
                </Box>
              </Box>

              <Dialog
                open={!!editingField}
                onClose={() => {
                  setEditingField(null);
                  setCurrentSection(null);
                  setFieldErrors({ label: false, name: false, type: false });
                }}
              >
                <DialogTitle>Edit Field</DialogTitle>
                <DialogContent>
                  <Box sx={{ mt: 2 }} component="form">
                    <TextField
                      fullWidth
                      name="label"
                      label="Label"
                      value={editFormData.label}
                      onChange={handleEditFormChange}
                      error={fieldErrors.label}
                      helperText={fieldErrors.label ? "Label is required" : ""}
                      sx={{ mb: 2 }}
                    />
                    <TextField
                      fullWidth
                      name="name"
                      label="Name"
                      value={editFormData.name}
                      onChange={handleEditFormChange}
                      error={fieldErrors.name}
                      helperText={fieldErrors.name ? "Name is required (lowercase letters, numbers, and underscores only)" : "Used for form submission (e.g., first_name)"}
                      sx={{ mb: 2, display: 'none' }}
                    />
                    <TextField
                      fullWidth
                      name="placeholder"
                      label="Placeholder"
                      value={editFormData.placeholder}
                      onChange={handleEditFormChange}
                      sx={{ mb: 2 }}
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          name="required"
                          checked={editFormData.required}
                          onChange={handleEditFormChange}
                        />
                      }
                      label="Required Field"
                      sx={{ mb: 2 }}
                    />

                    {editFormData.type === "Pick List" && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2">Options</Typography>
                        {editFormData.options.map((option, index) => (
                          <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <TextField
                              fullWidth
                              value={option}
                              onChange={(e) => handleOptionChange(index, e.target.value)}
                            />
                            <IconButton onClick={() => handleRemoveOption(index)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </Box>
                        ))}
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={handleAddOption}
                          startIcon={<Add />}
                        >
                          Add Option
                        </Button>
                      </Box>
                    )}
                  </Box>
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => {
                    setEditingField(null);
                    setCurrentSection(null);
                    setFieldErrors({ label: false, name: false, type: false });
                  }}>
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleSave}
                  >
                    Save
                  </Button>
                </DialogActions>
              </Dialog>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={() => setIsNameModalOpen(true)}
                  sx={{ mr: 2 }}
                >
                  Save
                </Button>
                <Button
                  variant="outlined"
                  onClick={navigateCancel}
                >
                  Cancel
                </Button>
              </Box>
            </Box>

            <Dialog
              open={isNameModalOpen}
              onClose={() => setIsNameModalOpen(false)}
            >
              <DialogTitle>Enter Form Name</DialogTitle>
              <DialogContent>
                <TextField
                  fullWidth
                  label="Form Name"
                  value={formNameInput}
                  onChange={(e) => setFormNameInput(e.target.value)}
                  sx={{ mt: 2 }}
                />
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setIsNameModalOpen(false)}>Cancel</Button>
                <Button
                  variant="contained"
                  onClick={handleSaveForm}
                >
                  Save
                </Button>
              </DialogActions>
            </Dialog>
          </DragDropContext>
        </ThemeProvider>
      </Card>
    </>
  );
};

export default WebformBuilder; 