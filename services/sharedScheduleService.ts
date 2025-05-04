import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getIndonesianHolidays, HolidayEvent } from '@/utils/indonesianHolidays';

export interface ScheduleEvent {
  id: string;
  title: string;
  start?: string | Date;
  end?: string | Date;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: number[];
  allDay?: boolean;
  color?: string;
  textColor?: string;
  description?: string;
  type: 'shift' | 'appointment' | 'task' | 'holiday' | 'schedule';
  employeeId?: string;
  employeeName?: string;
  staffRole?: string;
  branch?: string;
  staffAssigned?: string[];
  location?: string;
  holidayPolicy?: string;
  overtimeRate?: string;
}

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
  // Schedule templates for generating shifts
  templates: ScheduleTemplate[];
  addTemplate: (template: ScheduleTemplate) => void;
  updateTemplate: (id: number, updatedTemplate: Partial<ScheduleTemplate>) => void;
  deleteTemplate: (id: number) => void;
  setTemplates: (templates: ScheduleTemplate[]) => void;
  getTemplatesForBranch: (branch: string) => ScheduleTemplate[];
  
  // Actual events that display on the calendar
  events: ScheduleEvent[];
  addEvent: (event: ScheduleEvent) => void;
  updateEvent: (id: string, updatedEvent: Partial<ScheduleEvent>) => void;
  deleteEvent: (id: string) => void;
  setEvents: (events: ScheduleEvent[]) => void;
  
  // Settings
  showHolidays: boolean;
  showShifts: boolean;
  showAppointments: boolean;
  setShowHolidays: (show: boolean) => void;
  setShowShifts: (show: boolean) => void;
  setShowAppointments: (show: boolean) => void;
  
  // Initialization
  initialized: boolean;
  setInitialized: (initialized: boolean) => void;
  
  // Utility functions
  generateEventsFromTemplates: () => ScheduleEvent[];
  getFilteredEvents: () => ScheduleEvent[];
  regenerateEvents: () => void;
}

// Initialize with sample data
const initialTemplates: ScheduleTemplate[] = [
  {
    id: 1,
    title: 'Shift Pagi - Apoteker',
    startTime: '08:00',
    endTime: '15:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    color: '#22c55e', // green-500
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: ['Dr. Ahmad Suherman', 'Dr. Siti Faridah']
  },
  {
    id: 2,
    title: 'Shift Sore - Apoteker',
    startTime: '15:00',
    endTime: '22:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    color: '#22c55e', // green-500
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: ['Dr. Dian Permata', 'Dr. Rudi Hartono']
  },
  {
    id: 3,
    title: 'Shift Pagi - Asisten',
    startTime: '08:00',
    endTime: '15:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    color: '#3b82f6', // blue-500 
    staffRole: 'asisten',
    branch: 'Cabang Utama',
    staffAssigned: ['Hendra Wijaya', 'Ratna Dewi']
  },
  {
    id: 4,
    title: 'Shift Sore - Asisten',
    startTime: '15:00',
    endTime: '22:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    color: '#3b82f6', // blue-500
    staffRole: 'asisten',
    branch: 'Cabang Utama',
    staffAssigned: ['Agus Pratama', 'Maya Sari']
  },
  {
    id: 5,
    title: 'Shift Weekend - Apoteker',
    startTime: '09:00',
    endTime: '18:00',
    daysOfWeek: [6], // Saturday
    color: '#f59e0b', // amber-500
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: ['Dr. Ahmad Suherman', 'Dr. Dian Permata']
  }
];

// Convert a template to actual calendar events
export const applyTemplateToEvents = (template: ScheduleTemplate): ScheduleEvent[] => {
  // This would generate recurring events from the template
  // For simplicity in this implementation, we'll just create a sample event
  const events: ScheduleEvent[] = [];
  
  // Create one event per selected day of week
  template.daysOfWeek.forEach(day => {
    const eventId = `schedule-${template.id}-day-${day}`;
    events.push({
      id: eventId,
      title: template.title,
      startTime: template.startTime,
      endTime: template.endTime,
      daysOfWeek: [day],
      color: template.color,
      textColor: 'white',
      type: 'shift',
      staffRole: template.staffRole,
      branch: template.branch,
      staffAssigned: template.staffAssigned,
      description: `${template.title} di ${template.branch}`
    });
  });
  
  return events;
};

// Create a shared store for schedule data
export const useSharedScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      templates: initialTemplates,
      events: [],
      showHolidays: true,
      showShifts: true,
      showAppointments: true,
      initialized: false,
      
      // Template management
      addTemplate: (template) => set((state) => {
        const newTemplates = [...state.templates, template];
        return { templates: newTemplates };
      }),
      
      updateTemplate: (id, updatedTemplate) => set((state) => {
        const templateIndex = state.templates.findIndex(t => t.id === id);
        if (templateIndex === -1) return state;
        
        const newTemplates = [...state.templates];
        newTemplates[templateIndex] = {
          ...newTemplates[templateIndex],
          ...updatedTemplate
        };
        
        return { templates: newTemplates };
      }),
      
      deleteTemplate: (id) => set((state) => ({
        templates: state.templates.filter(t => t.id !== id)
      })),
      
      setTemplates: (templates) => set({ templates }),
      
      getTemplatesForBranch: (branch) => {
        return get().templates.filter(t => t.branch === branch);
      },
      
      // Event management
      addEvent: (event) => set((state) => ({
        events: [...state.events, event]
      })),
      
      updateEvent: (id, updatedEvent) => set((state) => {
        const eventIndex = state.events.findIndex(e => e.id === id);
        if (eventIndex === -1) return state;
        
        const newEvents = [...state.events];
        newEvents[eventIndex] = {
          ...newEvents[eventIndex],
          ...updatedEvent
        };
        
        return { events: newEvents };
      }),
      
      deleteEvent: (id) => set((state) => ({
        events: state.events.filter(e => e.id !== id)
      })),
      
      setEvents: (events) => set({ events }),
      
      // Settings
      setShowHolidays: (show) => set({ showHolidays: show }),
      setShowShifts: (show) => set({ showShifts: show }),
      setShowAppointments: (show) => set({ showAppointments: show }),
      
      // Initialization
      setInitialized: (initialized) => set({ initialized }),
      
      // Utility functions
      generateEventsFromTemplates: () => {
        const { templates } = get();
        let generatedEvents: ScheduleEvent[] = [];
        
        templates.forEach(template => {
          const events = applyTemplateToEvents(template);
          generatedEvents = [...generatedEvents, ...events];
        });
        
        return generatedEvents;
      },
      
      getFilteredEvents: () => {
        const { events, showHolidays, showShifts, showAppointments } = get();
        
        // Get Indonesian holidays for the current year
        const currentYear = new Date().getFullYear();
        const holidays = getIndonesianHolidays(currentYear).map(holiday => ({
          id: holiday.id,
          title: holiday.title,
          start: holiday.start,
          end: holiday.end,
          allDay: holiday.allDay,
          color: holiday.color,
          textColor: holiday.textColor,
          description: holiday.description,
          type: 'holiday' as const
        }));
        
        // Mix the events based on filters
        let filteredEvents: ScheduleEvent[] = [];
        
        if (showHolidays) {
          filteredEvents = [...filteredEvents, ...holidays];
        }
        
        if (showShifts || showAppointments) {
          filteredEvents = [...filteredEvents, ...events.filter(event => {
            if (event.type === 'shift' && showShifts) return true;
            if (event.type === 'appointment' && showAppointments) return true;
            if (event.type === 'schedule' && showShifts) return true;
            return false;
          })];
        }
        
        return filteredEvents;
      },
      
      regenerateEvents: () => {
        const { templates, generateEventsFromTemplates, setEvents } = get();
        
        // Generate events from templates
        const templateEvents = generateEventsFromTemplates();
        
        // Set the events
        setEvents(templateEvents);
      }
    }),
    {
      name: 'farmanesia-schedule-storage',
      partialize: (state) => ({
        templates: state.templates,
        events: state.events,
        showHolidays: state.showHolidays,
        showShifts: state.showShifts,
        showAppointments: state.showAppointments
      })
    }
  )
);

// Initialize the store when imported
export const initializeScheduleStore = () => {
  const { initialized, setInitialized, regenerateEvents } = useSharedScheduleStore.getState();
  
  if (!initialized) {
    regenerateEvents();
    setInitialized(true);
  }
  
  return useSharedScheduleStore.getState();
};
