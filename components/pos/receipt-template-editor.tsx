/**
 * Receipt Template Editor Component
 * 
 * Provides a UI for creating and editing receipt templates
 */

import React, { useState, useEffect } from 'react';
import { 
  ReceiptTemplate, 
  TemplateSection, 
  TemplateSectionType,
  TemplateAlignment,
  TemplateFontSize,
  TemplateFontStyle,
  receiptTemplateService 
} from '@/services/pos/receipt-template-service';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Card, 
  Button, 
  Input, 
  Select, 
  Checkbox, 
  Tabs, 
  Switch,
  Tooltip,
  message
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  CopyOutlined,
  EyeOutlined,
  MenuOutlined,
  SaveOutlined,
  UndoOutlined
} from '@ant-design/icons';
import { v4 as uuidv4 } from 'uuid';

const { TabPane } = Tabs;
const { Option } = Select;

interface ReceiptTemplateEditorProps {
  initialTemplateId?: string;
  onSave?: (template: ReceiptTemplate) => void;
  onPreview?: (template: ReceiptTemplate) => void;
  onCancel?: () => void;
}

export const ReceiptTemplateEditor: React.FC<ReceiptTemplateEditorProps> = ({
  initialTemplateId,
  onSave,
  onPreview,
  onCancel
}) => {
  const [template, setTemplate] = useState<ReceiptTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('sections');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Load the template on component mount
  useEffect(() => {
    const loadTemplate = async () => {
      try {
        setLoading(true);
        let loadedTemplate: ReceiptTemplate;

        if (initialTemplateId) {
          const existingTemplate = receiptTemplateService.getTemplateById(initialTemplateId);
          if (existingTemplate) {
            loadedTemplate = JSON.parse(JSON.stringify(existingTemplate));
          } else {
            // If template not found, load default
            loadedTemplate = receiptTemplateService.getDefaultTemplate(80);
          }
        } else {
          // Load default template if no ID provided
          loadedTemplate = receiptTemplateService.getDefaultTemplate(80);
        }

        setTemplate(loadedTemplate);
        if (loadedTemplate.sections.length > 0) {
          setSelectedSectionId(loadedTemplate.sections[0].id);
        }
      } catch (error) {
        console.error('Failed to load template:', error);
        message.error('Failed to load template');
      } finally {
        setLoading(false);
      }
    };

    loadTemplate();
  }, [initialTemplateId]);

  // Update template general properties
  const handleTemplatePropertyChange = (property: string, value: any) => {
    if (!template) return;

    setTemplate({
      ...template,
      [property]: value
    });
    setHasChanges(true);
  };

  // Handle section reordering via drag and drop
  const handleDragEnd = (result: any) => {
    if (!result.destination || !template) return;
    
    const sections = Array.from(template.sections);
    const [reorderedItem] = sections.splice(result.source.index, 1);
    sections.splice(result.destination.index, 0, reorderedItem);
    
    // Update order values
    const updatedSections = sections.map((section, index) => ({
      ...section,
      order: (index + 1) * 10
    }));
    
    setTemplate({
      ...template,
      sections: updatedSections
    });
    setHasChanges(true);
  };

  // Add a new section to the template
  const handleAddSection = (type: TemplateSectionType) => {
    if (!template) return;
    
    const newSectionId = uuidv4();
    const maxOrder = Math.max(...template.sections.map(s => s.order), 0);
    
    const newSection: TemplateSection = {
      id: newSectionId,
      type,
      order: maxOrder + 10,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.NORMAL
    };
    
    if (type === TemplateSectionType.CUSTOM_TEXT) {
      newSection.content = 'Custom text here';
    }
    
    const updatedSections = [...template.sections, newSection];
    
    setTemplate({
      ...template,
      sections: updatedSections
    });
    setSelectedSectionId(newSectionId);
    setHasChanges(true);
  };

  // Remove a section from the template
  const handleRemoveSection = (sectionId: string) => {
    if (!template) return;
    
    const updatedSections = template.sections.filter(s => s.id !== sectionId);
    
    setTemplate({
      ...template,
      sections: updatedSections
    });
    
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(updatedSections.length > 0 ? updatedSections[0].id : null);
    }
    
    setHasChanges(true);
  };

  // Update section properties
  const handleSectionPropertyChange = (sectionId: string, property: string, value: any) => {
    if (!template) return;
    
    const updatedSections = template.sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          [property]: value
        };
      }
      return section;
    });
    
    setTemplate({
      ...template,
      sections: updatedSections
    });
    setHasChanges(true);
  };

  // Save the template
  const handleSave = async () => {
    if (!template) return;
    
    try {
      setSaving(true);
      
      let savedTemplate: ReceiptTemplate;
      
      if (initialTemplateId && receiptTemplateService.getTemplateById(initialTemplateId)) {
        // Update existing template
        savedTemplate = receiptTemplateService.updateTemplate(initialTemplateId, template) as ReceiptTemplate;
      } else {
        // Create new template
        savedTemplate = receiptTemplateService.createTemplate(template);
      }
      
      message.success('Template saved successfully');
      setHasChanges(false);
      
      if (onSave) {
        onSave(savedTemplate);
      }
    } catch (error) {
      console.error('Failed to save template:', error);
      message.error('Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  // Preview the template
  const handlePreview = () => {
    if (!template || !onPreview) return;
    onPreview(template);
  };

  // Render section properties editor based on section type
  const renderSectionEditor = () => {
    if (!template || !selectedSectionId) return null;
    
    const section = template.sections.find(s => s.id === selectedSectionId);
    if (!section) return null;
    
    return (
      <div className="section-editor p-4">
        <h3>Section Properties</h3>
        
        <div className="mb-4">
          <label className="block mb-1">Visibility</label>
          <Switch 
            checked={section.visible} 
            onChange={value => handleSectionPropertyChange(section.id, 'visible', value)} 
          />
        </div>
        
        {section.type !== TemplateSectionType.DIVIDER && (
          <div className="mb-4">
            <label className="block mb-1">Alignment</label>
            <Select
              value={section.alignment}
              onChange={value => handleSectionPropertyChange(section.id, 'alignment', value)}
              style={{ width: '100%' }}
            >
              <Option value={TemplateAlignment.LEFT}>Left</Option>
              <Option value={TemplateAlignment.CENTER}>Center</Option>
              <Option value={TemplateAlignment.RIGHT}>Right</Option>
            </Select>
          </div>
        )}
        
        {section.type !== TemplateSectionType.DIVIDER && 
         section.type !== TemplateSectionType.LOGO && 
         section.type !== TemplateSectionType.BARCODE && (
          <div className="mb-4">
            <label className="block mb-1">Font Size</label>
            <Select
              value={section.fontSize}
              onChange={value => handleSectionPropertyChange(section.id, 'fontSize', value)}
              style={{ width: '100%' }}
            >
              <Option value={TemplateFontSize.SMALL}>Small</Option>
              <Option value={TemplateFontSize.NORMAL}>Normal</Option>
              <Option value={TemplateFontSize.LARGE}>Large</Option>
            </Select>
          </div>
        )}
        
        {section.type !== TemplateSectionType.DIVIDER && 
         section.type !== TemplateSectionType.LOGO && 
         section.type !== TemplateSectionType.BARCODE && (
          <div className="mb-4">
            <label className="block mb-1">Font Style</label>
            <Select
              value={section.fontStyle}
              onChange={value => handleSectionPropertyChange(section.id, 'fontStyle', value)}
              style={{ width: '100%' }}
              defaultValue={TemplateFontStyle.NORMAL}
            >
              <Option value={TemplateFontStyle.NORMAL}>Normal</Option>
              <Option value={TemplateFontStyle.BOLD}>Bold</Option>
              <Option value={TemplateFontStyle.ITALIC}>Italic</Option>
              <Option value={TemplateFontStyle.UNDERLINE}>Underlined</Option>
            </Select>
          </div>
        )}
        
        {(section.type === TemplateSectionType.CUSTOM_TEXT ||
          section.type === TemplateSectionType.HEADER ||
          section.type === TemplateSectionType.FOOTER) && (
          <div className="mb-4">
            <label className="block mb-1">Content</label>
            <Input.TextArea
              value={section.content || ''}
              onChange={e => handleSectionPropertyChange(section.id, 'content', e.target.value)}
              rows={3}
            />
          </div>
        )}
        
        {section.type === TemplateSectionType.CUSTOM_IMAGE && (
          <div className="mb-4">
            <label className="block mb-1">Image URL</label>
            <Input
              value={section.imageUrl || ''}
              onChange={e => handleSectionPropertyChange(section.id, 'imageUrl', e.target.value)}
              placeholder="https://example.com/image.png"
            />
          </div>
        )}
        
        <div className="mb-4">
          <label className="block mb-1">Padding</label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs">Top</label>
              <Input
                type="number"
                min={0}
                max={10}
                value={section.padding?.top || 0}
                onChange={e => handleSectionPropertyChange(section.id, 'padding', {
                  ...(section.padding || { top: 0, right: 0, bottom: 0, left: 0 }),
                  top: parseInt(e.target.value) || 0
                })}
              />
            </div>
            <div>
              <label className="text-xs">Bottom</label>
              <Input
                type="number"
                min={0}
                max={10}
                value={section.padding?.bottom || 0}
                onChange={e => handleSectionPropertyChange(section.id, 'padding', {
                  ...(section.padding || { top: 0, right: 0, bottom: 0, left: 0 }),
                  bottom: parseInt(e.target.value) || 0
                })}
              />
            </div>
            <div>
              <label className="text-xs">Left</label>
              <Input
                type="number"
                min={0}
                max={10}
                value={section.padding?.left || 0}
                onChange={e => handleSectionPropertyChange(section.id, 'padding', {
                  ...(section.padding || { top: 0, right: 0, bottom: 0, left: 0 }),
                  left: parseInt(e.target.value) || 0
                })}
              />
            </div>
            <div>
              <label className="text-xs">Right</label>
              <Input
                type="number"
                min={0}
                max={10}
                value={section.padding?.right || 0}
                onChange={e => handleSectionPropertyChange(section.id, 'padding', {
                  ...(section.padding || { top: 0, right: 0, bottom: 0, left: 0 }),
                  right: parseInt(e.target.value) || 0
                })}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading || !template) {
    return <div className="p-8 text-center">Loading template...</div>;
  }

  return (
    <div className="receipt-template-editor">
      <div className="flex justify-between mb-4">
        <div className="flex-1">
          <Input
            placeholder="Template Name"
            value={template.name}
            onChange={e => handleTemplatePropertyChange('name', e.target.value)}
            className="mb-2"
          />
          <Input
            placeholder="Template Description"
            value={template.description || ''}
            onChange={e => handleTemplatePropertyChange('description', e.target.value)}
          />
        </div>
        <div className="flex space-x-2 ml-4">
          <Button 
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
            disabled={!hasChanges}
          >
            Save
          </Button>
          <Button 
            icon={<EyeOutlined />} 
            onClick={handlePreview}
          >
            Preview
          </Button>
          {onCancel && (
            <Button 
              icon={<UndoOutlined />} 
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="flex">
        <Card className="flex-1 mr-4">
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="General Settings" key="settings">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Paper Width (mm)</label>
                  <Select
                    value={template.paperWidth}
                    onChange={value => handleTemplatePropertyChange('paperWidth', value)}
                    style={{ width: '100%' }}
                  >
                    <Option value={58}>58mm</Option>
                    <Option value={80}>80mm</Option>
                  </Select>
                </div>

                <div>
                  <label className="block mb-1">Character Set</label>
                  <Select
                    value={template.characterSet}
                    onChange={value => handleTemplatePropertyChange('characterSet', value)}
                    style={{ width: '100%' }}
                  >
                    <Option value="PC437_USA">PC437 (USA)</Option>
                    <Option value="PC850_MULTILINGUAL">PC850 (Multilingual)</Option>
                    <Option value="PC860_PORTUGUESE">PC860 (Portuguese)</Option>
                    <Option value="PC863_CANADIAN_FRENCH">PC863 (Canadian French)</Option>
                    <Option value="PC865_NORDIC">PC865 (Nordic)</Option>
                    <Option value="UTF8">UTF-8</Option>
                  </Select>
                </div>

                <div className="col-span-2">
                  <Checkbox
                    checked={template.paperAutocut}
                    onChange={e => handleTemplatePropertyChange('paperAutocut', e.target.checked)}
                  >
                    Auto-cut paper after printing
                  </Checkbox>
                </div>

                <div className="col-span-2">
                  <Checkbox
                    checked={template.openCashDrawer}
                    onChange={e => handleTemplatePropertyChange('openCashDrawer', e.target.checked)}
                  >
                    Open cash drawer after printing
                  </Checkbox>
                </div>
                
                <div className="col-span-2">
                  <Checkbox
                    checked={template.isDefault}
                    onChange={e => handleTemplatePropertyChange('isDefault', e.target.checked)}
                  >
                    Set as default template for {template.paperWidth}mm
                  </Checkbox>
                </div>
              </div>
            </TabPane>
            
            <TabPane tab="Sections" key="sections">
              <div className="flex mb-4">
                <div className="flex-1 text-sm text-gray-500">
                  Drag to reorder sections. Click to edit.
                </div>
                <div>
                  <Tooltip title="Add Section">
                    <Select
                      placeholder="Add Section"
                      onChange={handleAddSection}
                      style={{ width: 160 }}
                      suffixIcon={<PlusOutlined />}
                      value={null}
                    >
                      <Option value={TemplateSectionType.CUSTOM_TEXT}>Custom Text</Option>
                      <Option value={TemplateSectionType.CUSTOM_IMAGE}>Custom Image</Option>
                      <Option value={TemplateSectionType.DIVIDER}>Divider</Option>
                      <Option value={TemplateSectionType.LOGO}>Logo</Option>
                      <Option value={TemplateSectionType.BARCODE}>Barcode</Option>
                    </Select>
                  </Tooltip>
                </div>
              </div>

              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="receipt-sections">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-2"
                    >
                      {template.sections.map((section, index) => (
                        <Draggable key={section.id} draggableId={section.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`flex items-center border p-3 rounded-lg ${
                                !section.visible ? 'opacity-50' : ''
                              } ${
                                selectedSectionId === section.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                              }`}
                              onClick={() => setSelectedSectionId(section.id)}
                            >
                              <div {...provided.dragHandleProps} className="mr-2 cursor-grab">
                                <MenuOutlined />
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">
                                  {section.type.replace('_', ' ').replace(/\w\S*/g, 
                                    txt => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase())
                                  }
                                </div>
                                {section.content && (
                                  <div className="text-xs text-gray-500 truncate" style={{ maxWidth: 200 }}>
                                    {section.content}
                                  </div>
                                )}
                              </div>
                              <div className="flex space-x-2">
                                <Button 
                                  type="text" 
                                  icon={<DeleteOutlined />} 
                                  onClick={e => {
                                    e.stopPropagation();
                                    handleRemoveSection(section.id);
                                  }} 
                                  size="small"
                                />
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </TabPane>
          </Tabs>
        </Card>

        <Card title="Section Properties" className="w-80">
          {renderSectionEditor()}
        </Card>
      </div>
    </div>
  );
};

export default ReceiptTemplateEditor;
