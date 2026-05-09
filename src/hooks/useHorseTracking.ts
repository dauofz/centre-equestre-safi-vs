import { useState, useEffect } from 'react';
import { 
  healthService, 
  hoofService, 
  feedingService, 
  trainingService, 
  skillService, 
  behaviorService, 
  taskService, 
  alertService, 
  documentService, 
  historyService 
} from '../services/horseTrackingService';
import { 
  HorseHealthRecord, 
  HorseHoofCare, 
  HorseFeedingPlan, 
  HorseTrainingSession, 
  HorseSkillAssessment, 
  HorseBehaviorNote, 
  HorseCareTask, 
  HorseAlert, 
  HorseDocument, 
  HorseEvent 
} from '../types';

export function useHorseTracking(horseId: string | null) {
  const [loading, setLoading] = useState(false);
  const [healthRecords, setHealthRecords] = useState<HorseHealthRecord[]>([]);
  const [hoofCare, setHoofCare] = useState<HorseHoofCare[]>([]);
  const [feedingPlan, setFeedingPlan] = useState<HorseFeedingPlan | null>(null);
  const [trainingSessions, setTrainingSessions] = useState<HorseTrainingSession[]>([]);
  const [skills, setSkills] = useState<HorseSkillAssessment | null>(null);
  const [behaviorNotes, setBehaviorNotes] = useState<HorseBehaviorNote[]>([]);
  const [tasks, setTasks] = useState<HorseCareTask[]>([]);
  const [alerts, setAlerts] = useState<HorseAlert[]>([]);
  const [documents, setDocuments] = useState<HorseDocument[]>([]);
  const [events, setEvents] = useState<HorseEvent[]>([]);

  const fetchAll = async () => {
    if (!horseId) return;
    setLoading(true);
    try {
      const [
        health, 
        hoof, 
        feeding, 
        training, 
        latestSkill, 
        behavior, 
        taskList, 
        alertList, 
        docList, 
        eventList
      ] = await Promise.all([
        healthService.list(horseId),
        hoofService.list(horseId),
        feedingService.get(horseId),
        trainingService.list(horseId),
        skillService.getLatest(horseId),
        behaviorService.list(horseId),
        taskService.list(horseId),
        alertService.list(horseId),
        documentService.list(horseId),
        historyService.list(horseId)
      ]);

      setHealthRecords(health);
      setHoofCare(hoof);
      setFeedingPlan(feeding);
      setTrainingSessions(training);
      setSkills(latestSkill);
      setBehaviorNotes(behavior);
      setTasks(taskList);
      setAlerts(alertList);
      setDocuments(docList);
      setEvents(eventList);
    } catch (error) {
      console.error('Error fetching horse tracking data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (horseId) {
      fetchAll();
    }
  }, [horseId]);

  return {
    loading,
    healthRecords,
    hoofCare,
    feedingPlan,
    trainingSessions,
    skills,
    behaviorNotes,
    tasks,
    alerts,
    documents,
    events,
    refresh: fetchAll
  };
}
