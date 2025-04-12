import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types for our schedule management
export interface ScheduleTemplate {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  color: string;
  staffRole: string;
  branch: string;
  staffAssigned: string[];
  holidayPolicy?: string;
  overtimeRate?: string;
  branchAssignmentType?: string;
  temporaryBranch?: string;
  assignmentDuration?: string;
}

interface ScheduleState {
  templates: ScheduleTemplate[];
  activeTemplate: ScheduleTemplate | null;
  selectedBranch: string;
  setTemplates: (templates: ScheduleTemplate[]) => void;
  addTemplate: (template: ScheduleTemplate) => void;
  updateTemplate: (template: ScheduleTemplate) => void;
  deleteTemplate: (templateId: number) => void;
  setActiveTemplate: (template: ScheduleTemplate | null) => void;
  setSelectedBranch: (branch: string) => void;
  getTemplatesForBranch: (branch: string) => ScheduleTemplate[];
}

// Create a store for sharing schedule data between pages
export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      templates: [],
      activeTemplate: null,
      selectedBranch: 'Cabang Utama',
      
      setTemplates: (templates) => set({ templates }),
      
      addTemplate: (template) => set((state) => ({ 
        templates: [...state.templates, template] 
      })),
      
      updateTemplate: (template) => set((state) => ({ 
        templates: state.templates.map(t => 
          t.id === template.id ? template : t
        ) 
      })),
      
      deleteTemplate: (templateId) => set((state) => ({ 
        templates: state.templates.filter(t => t.id !== templateId) 
      })),
      
      setActiveTemplate: (template) => set({ activeTemplate: template }),
      
      setSelectedBranch: (branch) => set({ selectedBranch: branch }),
      
      getTemplatesForBranch: (branch) => {
        const { templates } = get();
        return templates.filter(t => {
          // Include templates for this specific branch
          if (t.branch === branch) return true;
          
          // Also include templates where staff is assigned to this branch temporarily
          if (t.branchAssignmentType === 'temporary' && t.temporaryBranch === branch) return true;
          
          // Also include templates with rotating assignments that might include this branch
          if (t.branchAssignmentType === 'rotating' && t.temporaryBranch === branch) return true;
          
          return false;
        });
      }
    }),
    {
      name: 'farmax-schedule-storage',
    }
  )
);

// Function to convert schedule templates to calendar events
export const convertTemplateToCalendarEvents = (template: ScheduleTemplate, date: Date = new Date()): any[] => {
  const events: any[] = [];
  const currentYear = date.getFullYear();
  const currentMonth = date.getMonth();
  
  // Get the first day of the month
  const firstDay = new Date(currentYear, currentMonth, 1);
  
  // Get the last day of the month
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  
  // For each day in the month
  for (let day = new Date(firstDay); day <= lastDay; day.setDate(day.getDate() + 1)) {
    const dayOfWeek = day.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Check if this day is in the template's daysOfWeek
    if (template.daysOfWeek.includes(dayOfWeek)) {
      const dateString = day.toISOString().split('T')[0]; // YYYY-MM-DD
      
      // Create event for this day
      events.push({
        id: `${template.id}-${dateString}`,
        title: template.title,
        start: `${dateString}T${template.startTime}:00`,
        end: `${dateString}T${template.endTime}:00`,
        backgroundColor: template.color,
        borderColor: template.color,
        className: template.color === '#4CAF50' ? 'hms-time-green' : 
                  template.color === '#2196F3' ? 'hms-time-blue' : 
                  template.color === '#9C27B0' ? 'hms-time-purple' : 
                  'hms-time-orange',
        staff_id: template.staffRole,
        editable: true,
        fullname: template.title,
        shift: template.color === '#4CAF50' ? 'shift 1' : 
               template.color === '#2196F3' ? 'shift 2' : 
               template.color === '#9C27B0' ? 'shift 3' : 
               'shift 4',
        // Additional properties for integration
        templateId: template.id,
        branch: template.branch,
        holidayPolicy: template.holidayPolicy,
        overtimeRate: template.overtimeRate,
        staffRole: template.staffRole,
        branchAssignmentType: template.branchAssignmentType,
        temporaryBranch: template.temporaryBranch,
        assignmentDuration: template.assignmentDuration
      });
    }
  }
  
  return events;
};

// Function to apply schedule template to actual schedule
export const applyTemplateToSchedule = (template: ScheduleTemplate, date: Date = new Date()): void => {
  const events = convertTemplateToCalendarEvents(template, date);
  
  // You would typically send these events to your backend API
  // For now, we'll just log them and store them in localStorage for demo purposes
  console.log(`Applying template "${template.title}" to schedule for ${template.branch}`);
  console.log('Generated events:', events);
  
  // Store in localStorage for demo
  const existingEvents = JSON.parse(localStorage.getItem('farmax-schedule-events') || '[]');
  localStorage.setItem('farmax-schedule-events', JSON.stringify([...existingEvents, ...events]));
  
  return;
};

// Export the service functions
export default {
  useScheduleStore,
  convertTemplateToCalendarEvents,
  applyTemplateToSchedule
};
