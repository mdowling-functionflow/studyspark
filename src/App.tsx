import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Flame, Plus, Clock, Target, Star, ChevronRight, ChevronLeft, Settings, X, Trash2, Book, Trophy, TrendingUp, Sparkles, Bell, Award } from 'lucide-react';

const StudySparkApp = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [showSettings, setShowSettings] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [dailyCompletions, setDailyCompletions] = useState({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: false,
    saturday: false,
    sunday: true
  });
  const [currentStreak, setCurrentStreak] = useState(7);
  const [todayCompleted, setTodayCompleted] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 1, subject: 'Math', description: 'Chapter 5 exercises', completed: false, priority: 'high' },
    { id: 2, subject: 'History', description: 'Essay on Civil War', completed: false, priority: 'medium' },
    { id: 3, subject: 'Chemistry', description: 'Lab report', completed: true, priority: 'low' }
  ]);
  const [exams, setExams] = useState([
    { id: 1, subject: 'Physics', description: 'Midterm Exam', dueDate: '2025-08-30', completed: false },
    { id: 2, subject: 'Math', description: 'Chapter 1-5 Test', dueDate: '2025-08-12', completed: false }
  ]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddExam, setShowAddExam] = useState(false);
  const [newTask, setNewTask] = useState({ subject: '', description: '', priority: 'medium' });
  const [newExam, setNewExam] = useState({ subject: '', description: '', dueDate: '' });
  const [homeSchedule, setHomeSchedule] = useState({
    monday: '15:30',
    tuesday: '15:30',
    wednesday: '14:00',
    thursday: '15:30',
    friday: '15:30'
  });
  const [tempSchedule, setTempSchedule] = useState({ ...homeSchedule });
  const [goals, setGoals] = useState([
    { id: 1, text: 'Read 30 minutes every day', progress: 0 },
    { id: 2, text: 'Finish math workbook by Friday', progress: 0 },
    { id: 3, text: 'Get A on next Chemistry test', progress: 0 }
  ]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState('');
  const [totalTasksCompleted, setTotalTasksCompleted] = useState(42);
  const [notifications, setNotifications] = useState(true);
  const [animateStreak, setAnimateStreak] = useState(false);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('studySparkData');
    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.tasks) setTasks(data.tasks);
      if (data.exams) setExams(data.exams);
      if (data.goals) setGoals(data.goals);
      if (data.currentStreak !== undefined) setCurrentStreak(data.currentStreak);
      if (data.totalTasksCompleted !== undefined) setTotalTasksCompleted(data.totalTasksCompleted);
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    const dataToSave = {
      tasks,
      exams,
      goals,
      currentStreak,
      totalTasksCompleted
    };
    localStorage.setItem('studySparkData', JSON.stringify(dataToSave));
  }, [tasks, exams, goals, currentStreak, totalTasksCompleted]);

  // Animate streak on completion
  useEffect(() => {
    if (todayCompleted) {
      setAnimateStreak(true);
      setTimeout(() => setAnimateStreak(false), 1000);
    }
  }, [todayCompleted]);

  const toggleTask = (id) => {
    const updatedTasks = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    
    const taskCompleted = updatedTasks.find(t => t.id === id)?.completed;
    if (taskCompleted) {
      setTotalTasksCompleted(prev => prev + 1);
    } else {
      setTotalTasksCompleted(prev => Math.max(0, prev - 1));
    }
    
    const allTasksCompleted = updatedTasks.filter(task => !task.completed).length === 0;
    if (allTasksCompleted && updatedTasks.length > 0) {
      const today = getDayOfWeek();
      setDailyCompletions(prev => ({ ...prev, [today]: true }));
      setTodayCompleted(true);
      if (!dailyCompletions[today]) {
        setCurrentStreak(prev => prev + 1);
      }
    }
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const deleteExam = (id) => {
    setExams(exams.filter(exam => exam.id !== id));
  };

  const addTask = () => {
    if (newTask.subject && newTask.description) {
      setTasks([...tasks, { 
        id: Date.now(), 
        ...newTask, 
        completed: false 
      }]);
      setNewTask({ subject: '', description: '', priority: 'medium' });
      setShowAddTask(false);
    }
  };

  const addExam = () => {
    if (newExam.subject && newExam.description && newExam.dueDate) {
      setExams([...exams, { 
        id: Date.now(), 
        ...newExam,
        completed: false
      }]);
      setNewExam({ subject: '', description: '', dueDate: '' });
      setShowAddExam(false);
    }
  };

  const completeExam = (id) => {
    setExams(exams.map(exam => 
      exam.id === id ? { ...exam, completed: true } : exam
    ));
  };

  const getUpcomingExams = () => {
    return exams
      .filter(exam => !exam.completed && new Date(exam.dueDate) >= new Date())
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 3);
  };

  const getWeeklyRate = () => {
    const completedDays = Object.values(dailyCompletions).filter(day => day).length;
    return Math.round((completedDays / 7) * 100);
  };

  const getDayOfWeek = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
  };

  const markNoHomeworkToday = () => {
    const today = getDayOfWeek();
    setDailyCompletions(prev => ({ ...prev, [today]: true }));
    setTodayCompleted(true);
    if (!dailyCompletions[today]) {
      setCurrentStreak(prev => prev + 1);
    }
  };

  const formatDueDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (date.toDateString() === today.toDateString()) {
      return '🔥 Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return '⏰ Tomorrow';
    } else if (diffDays <= 7 && diffDays > 0) {
      return `📅 ${diffDays} days`;
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  const formatTime = (time24) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const updateHomeTime = (day, time) => {
    setTempSchedule(prev => ({ ...prev, [day]: time }));
  };

  const addTimeForDay = (day) => {
    setTempSchedule(prev => ({ ...prev, [day]: '15:30' }));
  };

  const resetSchedule = () => {
    setTempSchedule({
      monday: '',
      tuesday: '',
      wednesday: '',
      thursday: '',
      friday: ''
    });
  };

  const saveSchedule = () => {
    setHomeSchedule({ ...tempSchedule });
    setShowSettings(false);
  };

  const addGoal = () => {
    if (newGoal.trim()) {
      setGoals([...goals, { 
        id: Date.now(), 
        text: newGoal.trim(),
        progress: 0
      }]);
      setNewGoal('');
      setShowAddGoal(false);
    }
  };

  const updateGoalProgress = (id, progress) => {
    setGoals(goals.map(goal => 
      goal.id === id ? { ...goal, progress } : goal
    ));
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(goal => goal.id !== id));
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'from-red-500 to-orange-500';
      case 'medium': return 'from-yellow-500 to-amber-500';
      case 'low': return 'from-green-500 to-emerald-500';
      default: return 'from-purple-500 to-pink-500';
    }
  };

  const getPriorityEmoji = (priority) => {
    switch(priority) {
      case 'high': return '🔥';
      case 'medium': return '⚡';
      case 'low': return '✨';
      default: return '📚';
    }
  };

  const getMonthName = (month) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months[month];
  };

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const navigateMonth = (direction) => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const today = new Date();
  const currentDay = today.getDate();
  const isCurrentMonthDisplay = currentMonth === today.getMonth() && currentYear === today.getFullYear();
  
  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => null);
  
  const streakDays = currentStreak > 0 && isCurrentMonthDisplay ? 
    Array.from({ length: Math.min(currentStreak, currentDay) }, (_, i) => currentDay - i).filter(d => d > 0) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white p-6 rounded-b-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="w-8 h-8 animate-pulse" />
              StudySpark
            </h1>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full ${animateStreak ? 'animate-bounce' : ''}`}>
                <Flame className="w-6 h-6 text-yellow-300 animate-pulse" />
                <span className="font-bold text-lg">{currentStreak} day streak!</span>
              </div>
              <button
                onClick={() => {
                  setTempSchedule({ ...homeSchedule });
                  setShowSettings(true);
                }}
                className="bg-white/20 backdrop-blur p-2 rounded-full hover:bg-white/30 transition-all transform hover:scale-110"
              >
                <Settings className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
            <p className="text-sm opacity-90 mb-1">Welcome back, Student! 👋</p>
            <p className="text-lg">You've completed {totalTasksCompleted} tasks total! Keep going! 💪</p>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-hidden flex flex-col animate-slideUp">
            <div className="flex items-center justify-between p-6 pb-0">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Settings className="w-6 h-6" />
                Settings
              </h2>
              <button
                onClick={() => setShowSettings(false)}
                className="bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition-all transform hover:scale-110"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 pt-4">
              <div className="space-y-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-purple-600" />
                    When do you get home from school?
                  </h3>
                  {Object.entries(tempSchedule).map(([day, time]) => (
                    <div key={day} className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl">
                      <label className="font-medium text-purple-900 capitalize">
                        {day}
                      </label>
                      <div className="flex items-center gap-2">
                        {time ? (
                          <>
                            <input
                              type="time"
                              value={time}
                              onChange={(e) => updateHomeTime(day, e.target.value)}
                              className="bg-white border-2 border-purple-200 rounded-xl px-3 py-1 text-purple-700 focus:border-purple-500 outline-none"
                            />
                            <span className="text-sm text-purple-600 font-medium">
                              {formatTime(time)}
                            </span>
                          </>
                        ) : (
                          <button
                            onClick={() => addTimeForDay(day)}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-xl text-sm font-semibold hover:shadow-lg transition-all"
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  <div className="flex gap-2 mt-6">
                    <button
                      onClick={resetSchedule}
                      className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-2xl font-semibold hover:bg-gray-300 transition-all"
                    >
                      Reset
                    </button>
                    <button
                      onClick={saveSchedule}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all transform hover:scale-105"
                    >
                      Save
                    </button>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4">
                    <p className="text-sm text-purple-800">
                      <Bell className="w-4 h-4 inline mr-1" />
                      <strong>Pro tip:</strong> We'll remind you to start homework 30 minutes after you get home!
                    </p>
                  </div>

                  {/* Notifications Toggle */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
                      <div className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-gray-800">Notifications</span>
                      </div>
                      <button
                        onClick={() => setNotifications(!notifications)}
                        className={`w-12 h-6 rounded-full transition-all ${
                          notifications ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-gray-300'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-all ${
                          notifications ? 'translate-x-6' : 'translate-x-0.5'
                        }`}></div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex gap-2 p-4">
        {[
          { id: 'home', icon: <Book className="w-4 h-4" /> },
          { id: 'homework', icon: <CheckCircle2 className="w-4 h-4" /> },
          { id: 'progress', icon: <TrendingUp className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 px-4 rounded-2xl font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === tab.id 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105' 
                : 'bg-white text-gray-600 hover:shadow-md'
            }`}
          >
            {tab.icon}
            {tab.id.charAt(0).toUpperCase() + tab.id.slice(1)}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="p-4">
        {activeTab === 'home' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-4 shadow-lg text-center">
                <Trophy className="w-6 h-6 mx-auto mb-1" />
                <p className="text-xl font-bold">{totalTasksCompleted}</p>
                <p className="text-xs opacity-90">Total Done</p>
              </div>
              <div className="bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-2xl p-4 shadow-lg text-center">
                <Flame className="w-6 h-6 mx-auto mb-1" />
                <p className="text-xl font-bold">{currentStreak}</p>
                <p className="text-xs opacity-90">Day Streak</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-4 shadow-lg text-center">
                <Award className="w-6 h-6 mx-auto mb-1" />
                <p className="text-xl font-bold">{getWeeklyRate()}%</p>
                <p className="text-xs opacity-90">This Week</p>
              </div>
            </div>

            {/* Upcoming Exams */}
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-600" />
                Upcoming Exams
              </h2>
              <div className="space-y-3">
                {getUpcomingExams().length > 0 ? (
                  getUpcomingExams().map((exam) => (
                    <div key={exam.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl hover:shadow-md transition-all">
                      <div className="flex-1">
                        <p className="font-semibold text-pink-900">
                          {exam.subject} 📝
                        </p>
                        <p className="text-sm text-pink-600">{exam.description}</p>
                        <p className="text-xs text-pink-500 font-medium mt-1">{formatDueDate(exam.dueDate)}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => completeExam(exam.id)}
                          className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:shadow-lg transition-all"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => deleteExam(exam.id)}
                          className="bg-red-100 text-red-600 p-2 rounded-xl hover:bg-red-200 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
                    <p className="text-gray-500">No upcoming exams! 🎉</p>
                  </div>
                )}
              </div>
            </div>

            {/* Today's Focus & This Week */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Today's Focus */}
              <div className="bg-white rounded-3xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Today's Focus
                </h2>
                <div className="space-y-3">
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4">
                    <p className="text-sm text-gray-600 mb-1">📅 {getMonthName(today.getMonth())} {currentDay}, {today.getFullYear()}</p>
                    <p className="font-semibold text-purple-800">
                      {getDayOfWeek().charAt(0).toUpperCase() + getDayOfWeek().slice(1)}
                    </p>
                  </div>
                  
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
                    <p className="text-sm font-medium text-gray-700 mb-2">Today's Tasks:</p>
                    <p className="text-2xl font-bold text-purple-700">
                      {tasks.filter(t => !t.completed).length} remaining
                    </p>
                    {todayCompleted && (
                      <div className="mt-2 flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-sm font-medium">All done!</span>
                      </div>
                    )}
                  </div>

                  {homeSchedule[getDayOfWeek()] && (
                    <div className="p-3 bg-yellow-50 rounded-2xl">
                      <p className="text-xs text-gray-600">Homework time:</p>
                      <p className="font-semibold text-yellow-700">
                        🏠 {formatTime(homeSchedule[getDayOfWeek()])}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* This Week Overview */}
              <div className="bg-white rounded-3xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  This Week
                </h2>
                <div className="space-y-2">
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                    const isToday = day === getDayOfWeek();
                    const completed = dailyCompletions[day];
                    return (
                      <div 
                        key={day}
                        className={`flex items-center justify-between p-2 rounded-xl transition-all ${
                          isToday 
                            ? 'bg-gradient-to-r from-purple-100 to-pink-100 shadow-sm' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <span className={`text-sm font-medium capitalize ${
                          isToday ? 'text-purple-700' : 'text-gray-600'
                        }`}>
                          {day.slice(0, 3)} {isToday && '•'}
                        </span>
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          completed 
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                            : 'bg-gray-200'
                        }`}>
                          {completed && <CheckCircle2 className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Week Progress</span>
                    <span className="font-bold text-purple-600">{getWeeklyRate()}%</span>
                  </div>
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                      style={{ width: `${getWeeklyRate()}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-3xl p-4">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setActiveTab('homework');
                    setShowAddTask(true);
                  }}
                  className="flex-1 min-w-[140px] bg-white py-3 px-4 rounded-2xl font-medium text-purple-700 hover:shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Homework
                </button>
                <button
                  onClick={() => {
                    setActiveTab('homework');
                    setShowAddExam(true);
                  }}
                  className="flex-1 min-w-[140px] bg-white py-3 px-4 rounded-2xl font-medium text-pink-700 hover:shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Book className="w-4 h-4" />
                  Add Exam
                </button>
                <button
                  onClick={() => setActiveTab('progress')}
                  className="flex-1 min-w-[140px] bg-white py-3 px-4 rounded-2xl font-medium text-purple-700 hover:shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Target className="w-4 h-4" />
                  View Goals
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'homework' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Add Task Button */}
            <button
              onClick={() => setShowAddTask(true)}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-3xl font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]"
            >
              <Plus className="w-6 h-6" />
              Add Homework
            </button>

            {/* Add Task Form */}
            {showAddTask && (
              <div className="bg-white rounded-3xl p-6 shadow-lg space-y-4 animate-slideUp">
                <input
                  type="text"
                  placeholder="Subject (e.g., Math, Science)"
                  value={newTask.subject}
                  onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                  className="w-full p-3 border-2 border-purple-200 rounded-2xl focus:border-purple-500 outline-none transition-all"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full p-3 border-2 border-purple-200 rounded-2xl focus:border-purple-500 outline-none transition-all"
                />
                <div className="flex gap-2">
                  <label className="flex-1">
                    <span className="text-sm text-gray-600 ml-2">Priority:</span>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                      className="w-full p-3 border-2 border-purple-200 rounded-2xl focus:border-purple-500 outline-none transition-all"
                    >
                      <option value="high">🔥 High</option>
                      <option value="medium">⚡ Medium</option>
                      <option value="low">✨ Low</option>
                    </select>
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={addTask}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddTask(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-2xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Success Message */}
            {todayCompleted && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl p-6 text-center animate-slideUp">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2 animate-bounce" />
                <h3 className="font-semibold text-lg text-green-800">All done for today! 🎉</h3>
                <p className="text-sm text-green-600 mt-1">Great job keeping your streak alive!</p>
              </div>
            )}

            {/* Task List */}
            <div className="space-y-3">
              {tasks.filter(task => !task.completed).map((task, index) => (
                <div
                  key={task.id}
                  className="bg-white rounded-3xl p-5 shadow-lg flex items-center gap-4 hover:shadow-xl transition-all animate-slideUp"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`w-2 h-12 bg-gradient-to-b ${getPriorityColor(task.priority)} rounded-full`}></div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-800">
                      {task.subject} {getPriorityEmoji(task.priority)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {task.description}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-2xl text-sm font-semibold hover:shadow-lg transition-all transform hover:scale-105"
                  >
                    Complete
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="bg-red-100 text-red-600 p-2 rounded-xl hover:bg-red-200 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Exam Button */}
            <button
              onClick={() => setShowAddExam(true)}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-4 rounded-3xl font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] mt-6"
            >
              <Plus className="w-6 h-6" />
              Add Exam
            </button>

            {/* Add Exam Form */}
            {showAddExam && (
              <div className="bg-white rounded-3xl p-6 shadow-lg space-y-4 animate-slideUp">
                <input
                  type="text"
                  placeholder="Subject"
                  value={newExam.subject}
                  onChange={(e) => setNewExam({ ...newExam, subject: e.target.value })}
                  className="w-full p-3 border-2 border-pink-200 rounded-2xl focus:border-pink-500 outline-none transition-all"
                />
                <input
                  type="text"
                  placeholder="Description (e.g., Midterm, Final)"
                  value={newExam.description}
                  onChange={(e) => setNewExam({ ...newExam, description: e.target.value })}
                  className="w-full p-3 border-2 border-pink-200 rounded-2xl focus:border-pink-500 outline-none transition-all"
                />
                <input
                  type="date"
                  placeholder="Exam Date"
                  value={newExam.dueDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewExam({ ...newExam, dueDate: e.target.value })}
                  className="w-full p-3 border-2 border-pink-200 rounded-2xl focus:border-pink-500 outline-none transition-all"
                />
                <div className="flex gap-2">
                  <button
                    onClick={addExam}
                    className="flex-1 bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddExam(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-2xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Exam List */}
            {exams.filter(exam => !exam.completed).length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-700 mt-4">Upcoming Exams 📝</h3>
                {exams.filter(exam => !exam.completed).map((exam, index) => (
                  <div
                    key={exam.id}
                    className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-3xl p-5 shadow-lg flex items-center gap-4 hover:shadow-xl transition-all animate-slideUp"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-800">
                        {exam.subject}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {exam.description}
                      </p>
                      <p className="text-xs text-pink-600 mt-1 font-medium">{formatDueDate(exam.dueDate)}</p>
                    </div>
                    <button
                      onClick={() => completeExam(exam.id)}
                      className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-2xl text-sm font-semibold hover:shadow-lg transition-all"
                    >
                      Complete
                    </button>
                    <button
                      onClick={() => deleteExam(exam.id)}
                      className="bg-red-100 text-red-600 p-2 rounded-xl hover:bg-red-200 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* No Homework Today Button */}
            <div className="mt-8">
              {!todayCompleted && (
                <button
                  onClick={markNoHomeworkToday}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-3xl font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]"
                >
                  <CheckCircle2 className="w-6 h-6" />
                  No Homework Today
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Achievement Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                <Calendar className="w-8 h-8 mb-2" />
                <p className="text-3xl font-bold">{getWeeklyRate()}%</p>
                <p className="text-sm opacity-90">Weekly Completion</p>
              </div>
              <div className="bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                <Flame className="w-8 h-8 mb-2 animate-pulse" />
                <p className="text-3xl font-bold">{currentStreak}</p>
                <p className="text-sm opacity-90">Day Streak 🔥</p>
              </div>
            </div>

            {/* Total Tasks Completed */}
            <div className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-3xl p-6 shadow-lg">
              <Trophy className="w-10 h-10 mb-2" />
              <p className="text-4xl font-bold">{totalTasksCompleted}</p>
              <p className="text-lg opacity-90">Total Tasks Completed!</p>
              <div className="mt-3 bg-white/20 rounded-full p-2 text-center">
                <p className="text-sm">Keep pushing! Next milestone: {Math.ceil(totalTasksCompleted / 10) * 10}</p>
              </div>
            </div>

            {/* Weekly Progress */}
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-purple-600" />
                This Week's Progress
              </h2>
              <div className="space-y-2">
                {Object.entries(dailyCompletions).map(([day, completed]) => {
                  const isToday = day === getDayOfWeek();
                  return (
                    <div key={day} className={`flex items-center justify-between p-3 rounded-2xl transition-all ${
                      isToday ? 'bg-gradient-to-r from-purple-100 to-pink-100' : 'bg-gray-50'
                    }`}>
                      <span className={`capitalize font-medium ${isToday ? 'text-purple-700' : 'text-gray-700'}`}>
                        {day} {isToday && '📍'}
                      </span>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        completed 
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-md' 
                          : 'bg-gray-300'
                      }`}>
                        {completed && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl">
                <p className="text-sm text-purple-700">
                  💡 Keep your streak alive by completing homework every day!
                </p>
              </div>
            </div>

            {/* Monthly Calendar */}
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  {getMonthName(currentMonth)} {currentYear}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigateMonth('prev')}
                    className="p-2 rounded-full hover:bg-gray-100 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => navigateMonth('next')}
                    className="p-2 rounded-full hover:bg-gray-100 transition-all"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-7 gap-2 mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <div key={index} className="text-center text-xs font-semibold text-gray-500">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {emptyDays.map((_, index) => (
                  <div key={`empty-${index}`} className="aspect-square"></div>
                ))}
                {calendarDays.map(day => {
                  const isToday = isCurrentMonthDisplay && day === currentDay;
                  const hasStreak = streakDays.includes(day) && isCurrentMonthDisplay;
                  
                  return (
                    <div
                      key={day}
                      className={`aspect-square flex items-center justify-center rounded-full text-sm font-medium transition-all ${
                        isToday && !hasStreak
                          ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-400 animate-pulse'
                          : hasStreak
                          ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
              
              {isCurrentMonthDisplay && (
                <div className="mt-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-3">
                  <p className="text-sm text-purple-800 font-medium text-center">
                    🔥 Keep your streak alive! Complete homework every day!
                  </p>
                </div>
              )}
            </div>

            {/* Goals with Progress */}
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                Your Goals
              </h2>
              
              {!showAddGoal ? (
                <button
                  onClick={() => setShowAddGoal(true)}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all mb-4 transform hover:scale-[1.02]"
                >
                  <Plus className="w-5 h-5 inline mr-2" />
                  Add Goal
                </button>
              ) : (
                <div className="space-y-3 mb-4 animate-slideUp">
                  <input
                    type="text"
                    placeholder="Enter your goal..."
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    className="w-full p-3 border-2 border-purple-200 rounded-2xl focus:border-purple-500 outline-none transition-all"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={addGoal}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-xl font-semibold hover:shadow-lg transition-all"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setShowAddGoal(false);
                        setNewGoal('');
                      }}
                      className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {goals.length > 0 ? (
                  goals.map((goal, index) => (
                    <div key={goal.id} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl animate-slideUp" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-gray-800 flex-1">
                          {goal.text}
                        </p>
                        <button
                          onClick={() => deleteGoal(goal.id)}
                          className="bg-red-100 text-red-600 p-2 rounded-xl hover:bg-red-200 transition-all ml-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                            style={{ width: `${goal.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-purple-700">{goal.progress}%</span>
                      </div>
                      <div className="flex gap-1 mt-2">
                        {[0, 25, 50, 75, 100].map(value => (
                          <button
                            key={value}
                            onClick={() => updateGoalProgress(goal.id, value)}
                            className="flex-1 text-xs py-1 rounded-lg bg-white hover:bg-purple-100 transition-all"
                          >
                            {value}%
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  !showAddGoal && (
                    <div className="text-center py-6">
                      <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500 mb-3">No goals yet!</p>
                      <p className="text-sm text-purple-600">Click "Add Goal" to get started!</p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
          animation-fill-mode: both;
        }
      `}</style>
    </div>
  );
};

export default StudySparkApp;