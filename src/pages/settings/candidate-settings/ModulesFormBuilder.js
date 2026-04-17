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
  Radio,
  RadioGroup,
} from "@mui/material";
import {
  Add, Delete, Edit, Visibility, VisibilityOff, DragHandle,
  TextFields, Email, Phone, CalendarToday, Numbers,
  CheckBox, List, AttachMoney, Percent, Link, Search,
  Functions, Person, Badge,
  Tag, RadioButtonUnchecked, AccessTime
} from "@mui/icons-material";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Select as AntSelect } from 'antd';
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { useUpdateModulesMutation, useGetModulesDetailsQuery, useAddModulesMutation } from "../../../redux/services/settings/ModuleService";
import { defaultFormData } from "./defaultFormData";
// import { useGetWebformDetailsQuery } from "../../../redux/services/settings/WebformService";
// Standard field types
const standardFieldTypes = [
  "Single Line",
  "Multi-Line",
  "Email",
  "Phone",
  "Date",
  "Number",
  "Checkbox",
  "Radio Button",
  "Multiple Radio Select",
  "Pick List",
  "Currency",
  "Percent",
  "URL",
  "Lookup",
  "Formula",
  'Multi Select',
  'Tags',
  'Description',
  'Time'
];

// Custom fields with special configurations


const theme = createTheme();

// Add this new type constant at the top of the file with other constants
const FIELD_TYPE = "FIELD";

const ModulesFormBuilder = () => {
  const navigate = useNavigate();
  const [sections, setSections] = useState(defaultFormData);
  const [editingField, setEditingField] = useState(null);
  const [currentSection, setCurrentSection] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [addWebfromFields, addWebformFieldsInfo] = useAddModulesMutation();
  const { id } = useParams();
  const isMobile = useMediaQuery('(max-width:425px)');
  // console.log(id);
  const { data: webformData, refetch: webformDataRefetch } = useGetModulesDetailsQuery(id);
  const [updateWebformFields, updateWebformFieldsInfo] = useUpdateModulesMutation();
  // console.log(webformData);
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
    options: [],
    isEditable: true
  });
  const [editingSectionName, setEditingSectionName] = useState(null);
  const [sectionNameEdit, setSectionNameEdit] = useState('');
  const [sectionLabelEdit, setSectionLabelEdit] = useState('');
  const [formNameInput, setFormNameInput] = useState('Candidate Application Form');
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);


  useEffect(() => {
    webformDataRefetch();
  }, []);
  useEffect(() => {
    if (webformData) {
      setSections(webformData?.data?.form?.map(section => ({
        ...section,
        fields: section.fields || []
      })));
      setFormNameInput(webformData?.data?.name);
      // console.log(webformData);
    }
  }, [webformData]);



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
          isEditable: currentField.isEditable,
        });
      }
    }
  }, [editingField, currentSection, sections]);

  const addSection = () => {
    setSections([...sections, {
      id: Date.now(),
      name: `Section ${sections.length + 1}`,
      label: `Section ${sections.length + 1}`,
      fields: [],
      isDelete: true
    }]);
  };  

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, type } = result;

    // Handle section reordering
    if (type === "SECTION") {
      if (source.droppableId === "sections" && destination.droppableId === "sections") {
        const newSections = Array.from(sections);
        const [removed] = newSections.splice(source.index, 1);
        newSections.splice(destination.index, 0, removed);
        setSections(newSections);
        return;
      }
    }

    // Handle field dragging
    if (type === FIELD_TYPE) {
      // Dragging from standard fields to section
      if (source.droppableId === "standard-fields") {
        const destSectionId = parseInt(destination.droppableId.split("-")[1], 10);
        const fieldType = standardFieldTypes[source.index];

        const newField = {
          id: Date.now(),
          type: fieldType,
          name: fieldType.toLowerCase().replace(/\s+/g, '_'),
          label: fieldType,
          placeholder: '',
          required: false,
          options: fieldType === "Pick List" ? ["Option 1", "Option 2"] : [],
          isEditable: true
        };

        setSections(prevSections =>
          prevSections?.map(section =>
            section.id === destSectionId
              ? { ...section, fields: [...section.fields, newField] }
              : section
          )
        );
      }
      // Reordering within or between sections
      else if (source.droppableId.startsWith("section-")) {
        const sourceSectionId = parseInt(source.droppableId.split("-")[1], 10);
        const destSectionId = parseInt(destination.droppableId.split("-")[1], 10);

        setSections(prevSections => {
          const newSections = prevSections?.map(section => ({
            ...section,
            fields: [...section.fields]
          }));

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

  const addField = (sectionId, fieldConfig) => {
    const newField = {
      id: Date.now(),
      type: fieldConfig.type,
      name: fieldConfig.name || fieldConfig.type.toLowerCase().replace(/\s+/g, '_'),
      label: fieldConfig.type,
      ...fieldConfig.defaultConfig
    };

    // Special handling for pick lists
    if (fieldConfig.type === "Pick List" || fieldConfig.type === "Radio Button" || fieldConfig.type === "Multiple Radio Select" || fieldConfig.type === "Tags" || fieldConfig.type === "Multi Select") {
      newField.options = ["Option 1", "Option 2"];
    }

    setSections(
      sections?.map((sec) =>
        sec.id === sectionId
          ? { ...sec, fields: [...sec.fields, newField] }
          : sec
      )
    );
  };

  const updateField = (updatedField) => {
    setSections(
      sections?.map((sec) =>
        sec.id === currentSection
          ? {
            ...sec,
            fields: sec.fields?.map((field) =>
              field.id === editingField ? { ...field, ...updatedField } : field
            ),
          }
          : sec
      )
    );
    setEditingField(null);
    setCurrentSection(null);
  };

  const deleteField = (sectionId, fieldId) => {
    setSections(
      sections.map((sec) =>
        sec.id === sectionId
          ? {
            ...sec,
            fields: sec.fields.filter((field) => field.id !== fieldId),
          }
          : sec
      )
    );
  };

  const deleteSection = (sectionId) => {
    const section = sections.find(sec => sec.id === sectionId);
    if (section?.isDelete) {
      setSections(sections.filter(sec => sec.id !== sectionId));
      // toast.success("Section deleted successfully!");
    }
  };

  const startEditingSectionName = (sectionId, currentName, currentLabel) => {
    setEditingSectionName(sectionId);
    setSectionNameEdit(currentName);
    setSectionLabelEdit(currentLabel);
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
      // Handle First Name and Last Name specially
      if (field.type === "First Name" || field.type === "Last Name") {
        return (
          <TextField
            {...commonProps}
            inputProps={{
              maxLength: field.maxLength,
              pattern: field.pattern
            }}
            helperText={field.helperText}
          />
        );
      }

      // Handle standard field types
      switch (field.type) {
        case "Single Line":
          return <TextField {...commonProps} variant="standard" />;
        case "Multi-Line":
          // return <TextField {...commonProps} sx={{width : "80%"}}  variant="standard" multiline rows={4} />;
          return <TextField {...commonProps} variant="standard" multiline rows={4} />;
        case "Email":
          return <TextField {...commonProps} variant="standard" type="email" />;
        case "Phone":
          return <TextField {...commonProps} variant="standard" type="tel" />;
        case "Date":
          return <TextField {...commonProps} variant="standard" type="date" InputLabelProps={{ shrink: true }} />;
        case "Number":
          return <TextField {...commonProps} variant="standard" type="number" />;
        case "Multiple Radio Select":
          return (
            <FormControl fullWidth sx={{ width: "80%" }}>
              <FormControlLabel
                value=""
                control={<RadioButtonUnchecked />}
                label={field.label}
                sx={{ display: 'none' }}
              />
              <Box>
                {field.options?.map((option, i) => (
                  <FormControlLabel
                    key={i}
                    control={
                      <Checkbox
                        checked={formValues[`${sectionId}-${field.id}`]?.includes(option) || false}
                        onChange={(e) => {
                          const currentValues = formValues[`${sectionId}-${field.id}`] || [];
                          let newValues;
                          if (e.target.checked) {
                            newValues = [...currentValues, option];
                          } else {
                            newValues = currentValues.filter(val => val !== option);
                          }
                          handleInputChange(sectionId, field.id, newValues);
                        }}
                      />
                    }
                    label={option}
                  />
                ))}
              </Box>
            </FormControl>
          );
        case "Radio Button":
          return (
            <FormControl fullWidth sx={{ width: "80%" }}>
              <FormControlLabel
                value=""
                control={<RadioButtonUnchecked />}
                label={field.label}
                sx={{ display: 'none' }}
              />
              <RadioGroup
                value={formValues[`${sectionId}-${field.id}`] || ""}
                onChange={(e) => handleInputChange(sectionId, field.id, e.target.value)}
              >
                {field.options?.map((option, i) => (
                  <FormControlLabel
                    key={i}
                    value={option}
                    control={<Radio />}
                    label={option}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          );
        case "Time":
          return <TextField {...commonProps} variant="standard" type="time" InputLabelProps={{ shrink: true }} />;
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
        case "Tags":
          return (
            <AntSelect
                mode="tags"
                style={{ width: '90%' }}
                value={formValues[`${sectionId}-${field.id}`] || []}
                onChange={(selectedIds) => handleInputChange(sectionId, field.id, selectedIds)}
                tokenSeparators={[',']}
                showSearch
                // filterOption={(input, option) =>
                //   option?.label.toLowerCase().includes(input.toLowerCase())
                // }
                options={field.options?.map(option => ({
                  label: option,
                  value: option
                })) || []}
              />
          );
        case "Multi Select":
          return (
            <FormControl fullWidth sx={{ width: "80%" }} variant="standard" >
              <InputLabel>{field.label}</InputLabel>
              <Select
                label={field.label}
                multiple
                value={formValues[`${sectionId}-${field.id}`] || []}
                onChange={(e) => handleInputChange(sectionId, field.id, e.target.value)}
              >
                {field.options?.map((option, i) => (
                  <MenuItem key={i} value={option}>{option}</MenuItem>
                ))}
              </Select>
            </FormControl>
          );
        case "Currency":
          return <TextField {...commonProps} variant="standard" />;
        case "Percent":
          return <TextField {...commonProps} variant="standard" />;
        case "URL":
          return <TextField {...commonProps} type="url" variant="standard" />;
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

  const renderSidebar = () => (
    <Box sx={{ 
      width: "18%", 
      borderRight: "1px solid #ccc", 
      p: 2,
      position: 'fixed',
      height: 'calc(70vh - 55px)', // Adjust based on your header height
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
          backgroundColor: "#fff",   // match your sidebar's bg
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
              {standardFieldTypes.map((type, index) => (
                <Draggable
                  key={`standard-${type}`}
                  draggableId={`standard-${type}`}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <Box
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      sx={{
                        p: 1.5,
                        border: "1px solid #e0e0e0",
                        borderRadius: 1,
                        my: 1,
                        cursor: "move",
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: snapshot.isDragging ? '#f0f0f0' : '#fff',
                        '&:hover': {
                          backgroundColor: '#f5f5f5'
                        }
                      }}
                    >
                      {getFieldIcon(type)}
                      <Typography sx={{ ml: 1.5 }}>{type}</Typography>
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
  );

  const getFieldIcon = (type) => {
    switch (type) {
      case "Single Line": return <TextFields sx={{ color: '#555' }} />;
      case "Multi-Line": return <TextFields sx={{ color: '#555' }} />;
      case "Email": return <Email sx={{ color: '#555' }} />;
      case "Phone": return <Phone sx={{ color: '#555' }} />;
      case "Date": return <CalendarToday sx={{ color: '#555' }} />;
      case "Number": return <Numbers sx={{ color: '#555' }} />;
      case "Checkbox": return <CheckBox sx={{ color: '#555' }} />;
      case "Radio Button": return <RadioButtonUnchecked sx={{ color: '#555' }} />;
      case "Multiple Radio Select": return <RadioButtonUnchecked sx={{ color: '#555' }} />;
      case "Pick List": return <List sx={{ color: '#555' }} />;
      case "Tags": return <Tag  sx={{ color: '#555' }} />;
      case "Multi Select": return <List sx={{ color: '#555' }} />;
      case "Currency": return <AttachMoney sx={{ color: '#555' }} />;
      case "Percent": return <Percent sx={{ color: '#555' }} />;
      case "URL": return <Link sx={{ color: '#555' }} />;
      case "Lookup": return <Search sx={{ color: '#555' }} />;
      case "Formula": return <Functions sx={{ color: '#555' }} />;
      case "Description": return <TextFields sx={{ color: '#555' }} />;
      case "Time": return <AccessTime sx={{ color: '#555' }} />;
      default: return <TextFields sx={{ color: '#555' }} />;
    }
  };

  const saveSectionName = (sectionId) => {
    if (sectionNameEdit.trim() && sectionLabelEdit.trim()) {
      // Check if the new name already exists in other sections
      const isDuplicate = sections.some(sec => 
        sec.id !== sectionId && sec.name === sectionLabelEdit.trim()
      );
      
      if (isDuplicate) {
        // Don't update and don't close the editing state
        toast.error('Section name already exists. Please choose a different name.');
        return;
      }
      
      setSections(
        sections.map((sec) =>
          sec.id === sectionId 
            ? { ...sec, name: sectionLabelEdit.trim(), label: sectionLabelEdit.trim() }
            : sec
        )
      );
    }
    setEditingSectionName(null);
    setSectionNameEdit('');
    setSectionLabelEdit('');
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
    if (currentSection && editFormData.name) {
      sections.forEach(section => { 
      if (section) {
        const duplicate = section.fields.some(
          field =>
            field.name === editFormData.name &&
            field.id !== editingField // Exclude the field being edited
        );
        if (duplicate) {
          newErrors.label = true;
        }
      }
    })
    }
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
    setEditFormData(prev => {
      if (name === 'label' && editFormData.isEditable) {
        return {
          ...prev,
          label: value,
          name: value
            .toLowerCase()
            .replace(/\s+/g, '_')
            .replace(/[^a-z0-9_]/g, '') // remove special chars
        };
      }

      return {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };

    });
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

  const globalUser = JSON.parse(localStorage.getItem("globalUser"));

  const handleSaveForm = async () => {
    const formData = {
      company: globalUser.company.id,
      name: formNameInput || "Sample Form",
      form: sections
    };

    try {
      if (!id) {
        const result = await addWebfromFields({
          company: globalUser.company.id,
          name: formNameInput,
          form: sections,
          module_type: 'candidate'
        });
        
        if (result.error) {
          toast.error(result.error.data?.message || 'Error saving form. Please try again.');
        } else {
          toast.success('Form saved successfully!');
          navigate('/dashboard/candidate-settings/modules');
        }
      } else {
        const result = await updateWebformFields({
          id,
          company: globalUser.company.id,
          name: formNameInput,
          form: sections
        });
        
        if (result.error) {
          console.log(result);
          
          toast.error(result.error.data?.message || result.error.data.msg || 'Error updating form. Please try again.');
        } else {
          toast.success('Form updated successfully!');
          navigate('/dashboard/candidate-settings/modules');
        }
      }

    } finally {
      setIsNameModalOpen(false);
      setFormNameInput('');
    }
  };
  const navigateCancel = () => {
    navigate('/dashboard/candidate-settings/modules');
  };
  return (
    <>
      
      <Box sx={{ 
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: 'white',
        borderBottom: '1px solid #e0e0e0',
        width: '100%'
      }}>
        <Container maxWidth="xl">
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            py: 2,
            gap: 2
          }}> 
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <div className="backbutton tt-back">
                <ArrowBackIosIcon
                  onClick={navigateCancel}
                  sx={{ cursor: 'pointer' }}
                />
              </div>
              <Typography variant="h5" component="h1" sx={{ m: 0 }}>
                {id ? 'Update' : 'Create'} Module
              </Typography>
            </Box>

            <Box sx={{ 
              display: "flex", 
              gap: 2,
              width: { xs: '100%', sm: 'auto' },
              justifyContent: { xs: 'flex-end', sm: 'flex-start' }
            }}>
              <Button 
                variant="contained" 
                onClick={addSection} 
                startIcon={<Add />}
                fullWidth={false}
              >
                Add Section
              </Button>
              <Button
                variant="contained"
                color={previewMode ? "secondary" : "primary"}
                onClick={() => setPreviewMode(!previewMode)}
                startIcon={previewMode ? <VisibilityOff /> : <Visibility />}
                fullWidth={false}
              >
                {previewMode ? "Exit Preview" : "Preview"}
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      <Card
        sx={{ height: '68vh', overflowY: 'auto', marginTop: '10px' }}      
      >
        <ThemeProvider theme={theme}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Box sx={{ display: "flex", flexDirection: "column", p: 3 }}>
            

              <Box sx={{ display: "flex" }}>
                {!previewMode && renderSidebar()}

                <Box sx={{ width: previewMode ? "100%" : "75%", p: 2,  ml: previewMode ? 0 : "25%" }}>
                  <Droppable droppableId="sections" type="SECTION">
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
                                sx={{ mt: 1 }}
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
                                          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, gap: 2 }}>
                                            <TextField
                                              value={sectionNameEdit}
                                              onChange={(e) => setSectionNameEdit(e.target.value)}
                                              size="small"
                                              label="Section Name"

                                              // sx={{ flexGrow: 1, display: 'none' }}
                                              sx={{ flexGrow: 1 }}
                                              autoFocus
                                              onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                  saveSectionName(section.id);
                                                }
                                              }}
                                            />
                                            <TextField
                                              value={sectionLabelEdit}
                                              onChange={(e) => setSectionLabelEdit(e.target.value)}
                                              size="small"
                                              label="Section Label"
                                              sx={{ flexGrow: 1 }}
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
                                          <Box sx={{ flexGrow: 1 }}>
                                            <Typography
                                              variant="h6"
                                              sx={{ display : 'none' }} 
                                              onClick={() => startEditingSectionName(section.id, section.name, section.label || section.name)}
                                            >
                                              {section.name}
                                            </Typography>
                                            <Typography
                                              variant="h6"
                                              // color="text.secondary"
                                              onClick={() => startEditingSectionName(section.id, section.name, section.label || section.name)}
                                            >
                                              {section.label || section.name}
                                            </Typography>
                                          </Box>
                                        )}
                                      </Box>
                                    ) : (
                                      <Box>
                                        <Typography variant="h6">
                                          {section.name}
                                        </Typography>
                                        <Typography variant="subtitle2" color="text.secondary">
                                          {section.label || section.name}
                                        </Typography>
                                      </Box>
                                    )}

                                    {!previewMode && (
                                      <IconButton
                                        onClick={() => deleteSection(section.id)}
                                        color="error"
                                        disabled={!section.isDelete}  
                                      >
                                        <Delete />
                                      </IconButton>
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
                                                <Grid item xs={12} md={previewMode ? 6 : 12}
                                                >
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
                                                          onClick={() => deleteField(section.id, field.id)}
                                                          disabled={field.isdelete === false}
                                                          sx={{ 
                                                            color: field.isdelete === false ? 'rgba(0, 0, 0, 0.26)' : 'inherit'
                                                          }}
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
                      helperText={
                        fieldErrors.label
                          ? "This Field Already Available, must be unique, and use only lowercase letters, numbers, and underscores"
                          : "Label is required"
                      }
                      // helperText={fieldErrors.label ? "Label is required" : ""}
                      sx={{ mb: 2 }}
                    />
                    <TextField
                      fullWidth
                      name="name"
                      label="Name"
                      value={editFormData.name}
                      onChange={handleEditFormChange}
                      error={fieldErrors.name}
                       helperText={
                        fieldErrors.name
                          ? "Name is required, must be unique, and use only lowercase letters, numbers, and underscores"
                          : "Used for form submission (e.g., first_name)"
                      }
                      // sx={{ mb: 2, display: editFormData.isEditable ? "block" : "none"  }}
                      // sx={{ mb: 2, display:  "none" }}
                      disabled = {!editFormData.isEditable}
                    />
                    <TextField
                      fullWidth
                      name="placeholder"
                      label="Placeholder"
                      value={editFormData.placeholder}
                      onChange={handleEditFormChange}
                      sx={{ mb: 2 }}
                    />
                    {/* <FormControl fullWidth sx={{ mb: 2 }} error={fieldErrors.type}>
                    <InputLabel>Field Type</InputLabel>
                    <Select
                      name="type"
                      label="Field Type"
                      value={editFormData.type}
                      onChange={handleEditFormChange}
                    >
                      {[...customFields.map(f => f.type), ...standardFieldTypes].map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                    {fieldErrors.type && (
                      <Typography variant="caption" color="error">
                        Field type is required
                      </Typography>
                    )}
                  </FormControl> */}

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

                    {(editFormData.type === "Pick List" || editFormData.type === "Radio Button" || editFormData.type === "Multiple Radio Select" || editFormData.type === "Multi Select" || editFormData.type === "Tags") && (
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

              <Button
                variant="contained"
                onClick={() => setIsNameModalOpen(true)}
                sx={{ mt: 2, alignSelf: 'flex-end' }}
              >
                Save
              </Button>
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

export default ModulesFormBuilder;