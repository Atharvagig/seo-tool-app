import React, { useState, useEffect, useRef } from 'react';
import { Search, BarChart2, Link, Target, FileText, Settings, HelpCircle, User, Sparkles, X, Clipboard, Mail, Download, ChevronDown, ClipboardList, Send, LogOut, Eye, EyeOff, Camera, Award } from 'lucide-react';

// --- Gemini API Call ---
const callGeminiAPI = async (prompt, maxRetries = 3) => {
  let chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
  const payload = { contents: chatHistory };
  const apiKey = ""; // This will be handled by the environment
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();
      if (result.candidates?.[0]?.content?.parts?.[0]) {
        return result.candidates[0].content.parts[0].text;
      } else {
        throw new Error("Invalid API response structure");
      }
    } catch (error) {
      console.error(`Attempt ${i + 1} failed:`, error);
      if (i === maxRetries - 1) return "Failed to get a response from the AI. Please try again later.";
      await new Promise(res => setTimeout(res, Math.pow(2, i) * 1000));
    }
  }
};


// --- Mock API Functions ---
const fetchDashboardData = () => new Promise(resolve => setTimeout(() => resolve({
  organicTraffic: 12870, trafficChange: "+5.2%", keywords: 234, keywordsChange: "+12",
  backlinks: 4589, backlinksChange: "+250", healthScore: 88,
}), 1000));
const fetchKeywords = () => new Promise(resolve => setTimeout(() => resolve([
  { keyword: 'best seo tool', position: 1, volume: 12000, difficulty: 92 },
  { keyword: 'keyword rank tracker', position: 3, volume: 8500, difficulty: 85 },
  { keyword: 'backlink analysis', position: 2, volume: 9500, difficulty: 88 },
  { keyword: 'on-page seo checker', position: 5, volume: 6000, difficulty: 78 },
]), 1000));

// --- UI Components ---
const Card = ({ title, value, icon, change }) => (
  <div className="bg-white rounded-lg shadow-md p-6 flex-1">
    <div className="flex items-center justify-between"><p className="text-sm font-medium text-gray-500">{title}</p>{icon}</div>
    <p className="text-3xl font-bold mt-2">{value}</p>
    {change && <p className={`text-sm mt-1 ${change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{change}</p>}
  </div>
);
const Loader = () => (<div className="flex justify-center items-center h-full p-4"><div className="loader"></div></div>);
const CopyButton = ({ textToCopy }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) { console.error('Failed to copy text: ', err); }
        document.body.removeChild(textArea);
    };
    return (<button onClick={handleCopy} className="absolute top-2 right-2 bg-gray-200 hover:bg-gray-300 p-2 rounded-md transition-colors">{copied ? <span className="text-green-500 text-xs">Copied!</span> : <Clipboard size={18} />}</button>);
};

// --- Main Views ---
const Dashboard = () => {
  const [data, setData] = useState(null);
  const [rankingScore, setRankingScore] = useState(0);

  useEffect(() => {
    fetchDashboardData().then(fetchedData => {
      setData(fetchedData);
      calculateRankingScore(fetchedData);
    });
  }, []);

  const calculateRankingScore = (d) => {
    // Normalize metrics to a 0-100 scale. Define reasonable "max" values for this simulation.
    const maxTraffic = 50000;
    const maxKeywords = 500;
    const maxBacklinks = 10000;

    const trafficScore = Math.min((d.organicTraffic / maxTraffic) * 100, 100);
    const keywordScore = Math.min((d.keywords / maxKeywords) * 100, 100);
    const backlinkScore = Math.min((d.backlinks / maxBacklinks) * 100, 100);
    
    // Weights for each metric
    const healthWeight = 0.4;
    const keywordWeight = 0.3;
    const backlinkWeight = 0.2;
    const trafficWeight = 0.1;

    const score = 
        (d.healthScore * healthWeight) +
        (keywordScore * keywordWeight) +
        (backlinkScore * backlinkWeight) +
        (trafficScore * trafficWeight);
        
    setRankingScore(Math.round(score));
  };


  if (!data) return <Loader />;
  return (
    <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
            <Card title="Ranking Score" value={`${rankingScore} / 100`} icon={<Award className="text-amber-500" />} change="Stable" />
            <Card title="Organic Traffic" value={data.organicTraffic.toLocaleString()} icon={<BarChart2 className="text-blue-500" />} change={`${data.trafficChange} last month`} />
            <Card title="Keywords in Top 10" value={data.keywords} icon={<Search className="text-green-500" />} change={`${data.keywordsChange} this week`} />
            <Card title="Total Backlinks" value={data.backlinks.toLocaleString()} icon={<Link className="text-purple-500" />} change={`${data.backlinksChange} last month`} />
            <Card title="Site Health" value={`${data.healthScore}%`} icon={<Target className="text-red-500" />} change="No critical issues" />
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Organic Traffic Over Time</h2>
            <div className="h-96 flex items-center justify-center bg-gray-100 rounded-md"><p className="text-gray-500">Chart would be here</p></div>
        </div>
    </div>
  );
};
const KeywordTracker = () => {
  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ideaQuery, setIdeaQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedIdeas, setGeneratedIdeas] = useState('');
  useEffect(() => { fetchKeywords().then(data => { setKeywords(data); setLoading(false); }); }, []);
  const handleGenerateIdeas = async () => {
      if (!ideaQuery.trim()) return;
      setIsGenerating(true); setGeneratedIdeas('');
      const prompt = `As an SEO expert, generate a list of related keyword ideas for "${ideaQuery}". Include long-tail keywords, question-based keywords, and commercial intent keywords. Format the output as a clean list using markdown headings for each category.`;
      const result = await callGeminiAPI(prompt);
      setGeneratedIdeas(result); setIsGenerating(false);
  };
  return (
    <div className="p-8"><h1 className="text-3xl font-bold mb-6">Keyword Rank Tracker</h1><div className="bg-white rounded-lg shadow-md p-6 mb-8"><h2 className="text-xl font-bold mb-4 flex items-center"><Sparkles className="text-purple-500 mr-2" />AI Keyword Idea Generator</h2><div className="flex items-center gap-4"><input type="text" value={ideaQuery} onChange={(e) => setIdeaQuery(e.target.value)} placeholder="Enter a seed keyword (e.g., 'content marketing')" className="border rounded-md px-3 py-2 flex-grow" /><button onClick={handleGenerateIdeas} disabled={isGenerating} className="bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600 disabled:bg-purple-300 flex items-center">{isGenerating ? 'Generating...' : '✨ Generate Ideas'}</button></div>{isGenerating && <Loader />}{generatedIdeas && (<div className="mt-6 p-4 bg-gray-50 rounded-md border max-h-96 overflow-y-auto"><pre className="whitespace-pre-wrap font-sans">{generatedIdeas}</pre></div>)}</div><div className="bg-white rounded-lg shadow-md"><div className="p-4 flex justify-between items-center border-b"><input type="text" placeholder="Search keywords..." className="border rounded-md px-3 py-2 w-1/3" /><button className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">Add Keywords</button></div>{loading ? <Loader /> : (<table className="w-full"><thead><tr className="bg-gray-50"><th className="p-4 text-left font-medium text-gray-600">Keyword</th><th className="p-4 text-left font-medium text-gray-600">Position</th><th className="p-4 text-left font-medium text-gray-600">Search Volume</th><th className="p-4 text-left font-medium text-gray-600">Difficulty</th></tr></thead><tbody>{keywords.map((kw, index) => (<tr key={index} className="border-b hover:bg-gray-50"><td className="p-4">{kw.keyword}</td><td className="p-4">{kw.position}</td><td className="p-4">{kw.volume.toLocaleString()}</td><td className="p-4">{kw.difficulty}</td></tr>))}</tbody></table>)}</div></div>
  );
};
const OnPageSEO = () => {
    const [keyword, setKeyword] = useState(''); const [isGenerating, setIsGenerating] = useState(false); const [generatedContent, setGeneratedContent] = useState(null);
    const handleGenerateContent = async () => {
        if (!keyword.trim()) return; setIsGenerating(true); setGeneratedContent(null);
        const prompt = `You are an expert SEO copywriter. For the target keyword "${keyword}", generate: 1. A compelling SEO title under 60 characters. 2. An engaging meta description under 160 characters. 3. A hierarchical blog post outline. Format with markdown headings: **SEO Title:**, **Meta Description:**, **Content Outline:**.`;
        const result = await callGeminiAPI(prompt);
        const titleMatch = result.match(/\*\*SEO Title:\*\*\s*([\s\S]*?)\n\n/); const descMatch = result.match(/\*\*Meta Description:\*\*\s*([\s\S]*?)\n\n/); const outlineMatch = result.match(/\*\*Content Outline:\*\*\s*([\s\S]*)/);
        setGeneratedContent({ title: titleMatch ? titleMatch[1].trim() : "N/A", description: descMatch ? descMatch[1].trim() : "N/A", outline: outlineMatch ? outlineMatch[1].trim() : "N/A" }); setIsGenerating(false);
    };
    return (
        <div className="p-8"><h1 className="text-3xl font-bold mb-6">On-Page SEO Content Generator</h1><div className="bg-white rounded-lg shadow-md p-6"><h2 className="text-xl font-bold mb-4 flex items-center"><Sparkles className="text-green-500 mr-2" />AI Content Brief</h2><div className="flex items-center gap-4"><input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Enter your target keyword..." className="border rounded-md px-3 py-2 flex-grow" /><button onClick={handleGenerateContent} disabled={isGenerating} className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:bg-green-300 flex items-center">{isGenerating ? 'Generating...' : '✨ Generate Brief'}</button></div>{isGenerating && <Loader />}{generatedContent && (<div className="mt-8 space-y-6"><div><h3 className="font-bold text-lg mb-2">SEO Title</h3><div className="relative p-4 bg-gray-50 rounded-md border"><p>{generatedContent.title}</p><CopyButton textToCopy={generatedContent.title} /></div></div><div><h3 className="font-bold text-lg mb-2">Meta Description</h3><div className="relative p-4 bg-gray-50 rounded-md border"><p>{generatedContent.description}</p><CopyButton textToCopy={generatedContent.description} /></div></div><div><h3 className="font-bold text-lg mb-2">Content Outline</h3><div className="relative p-4 bg-gray-50 rounded-md border max-h-96 overflow-y-auto"><pre className="whitespace-pre-wrap font-sans">{generatedContent.outline}</pre><CopyButton textToCopy={generatedContent.outline} /></div></div></div>)}</div></div>
    );
};
const Reports = () => {
    const [report, setReport] = useState(null); const [isGenerating, setIsGenerating] = useState(false); const [mockData, setMockData] = useState(null);
    useEffect(() => { fetchDashboardData().then(setMockData); }, []);
    const handleGenerateReport = async () => {
        if (!mockData) return; setIsGenerating(true); setReport(null);
        const prompt = `You are an SEO analyst. Write a summary for a monthly performance report based on this data:\n- Organic Traffic: ${mockData.organicTraffic.toLocaleString()} (Change: ${mockData.trafficChange})\n- Keywords in Top 10: ${mockData.keywords} (Change: ${mockData.keywordsChange})\n- Total Backlinks: ${mockData.backlinks.toLocaleString()} (Change: ${mockData.backlinksChange})\n- Site Health Score: ${mockData.healthScore}%\n\nThe summary should be easy to understand for a non-technical client. Highlight key achievements and suggest actionable next steps for the upcoming month. Format it with clear headings using markdown.`;
        const summary = await callGeminiAPI(prompt);
        setReport({ summary: summary, date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), data: mockData }); setIsGenerating(false);
    };
    return (
        <div className="p-8"><h1 className="text-3xl font-bold mb-6">SEO Reports</h1><div className="bg-white rounded-lg shadow-md p-6"><h2 className="text-xl font-bold mb-4">Generate a New Report</h2><p className="text-gray-600 mb-4">Create a comprehensive summary of your site's recent performance.</p><button onClick={handleGenerateReport} disabled={isGenerating || !mockData} className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600 disabled:bg-teal-300 flex items-center">{isGenerating ? 'Generating...' : <> <Sparkles className="mr-2" size={18}/> Generate Monthly Report</>}</button>{isGenerating && <Loader />}{report && (<div className="mt-8 border-t pt-6"><div className="flex justify-between items-center mb-4"><div><h2 className="text-2xl font-bold">Monthly Performance Report</h2><p className="text-gray-500">Generated on {report.date}</p></div><button className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-800 flex items-center"><Download size={18} className="mr-2" /> Download PDF</button></div><div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"><div className="bg-gray-50 p-4 rounded-md"><p className="text-sm text-gray-500">Organic Traffic</p><p className="text-2xl font-bold">{report.data.organicTraffic.toLocaleString()}</p><p className="text-sm text-green-500">{report.data.trafficChange}</p></div><div className="bg-gray-50 p-4 rounded-md"><p className="text-sm text-gray-500">Keywords in Top 10</p><p className="text-2xl font-bold">{report.data.keywords}</p><p className="text-sm text-green-500">{report.data.keywordsChange}</p></div><div className="bg-gray-50 p-4 rounded-md"><p className="text-sm text-gray-500">Total Backlinks</p><p className="text-2xl font-bold">{report.data.backlinks.toLocaleString()}</p><p className="text-sm text-green-500">{report.data.backlinksChange}</p></div><div className="bg-gray-50 p-4 rounded-md"><p className="text-sm text-gray-500">Site Health</p><p className="text-2xl font-bold">{report.data.healthScore}%</p></div></div><h3 className="text-xl font-bold mb-2">AI-Powered Summary & Recommendations</h3><div className="p-4 bg-gray-50 rounded-md border prose max-w-none"><pre className="whitespace-pre-wrap font-sans">{report.summary}</pre></div></div>)}</div></div>
    );
};
const SettingsComponent = () => {
    const [settings, setSettings] = useState({ defaultUrl: 'https://my-site.com', notifications: { weeklyReports: true, keywordAlerts: false, }, theme: 'light', }); const [saved, setSaved] = useState(false);
    const handleToggle = (key) => { setSettings(prev => ({ ...prev, notifications: { ...prev.notifications, [key]: !prev.notifications[key] } })); };
    const handleSave = () => { console.log("Settings saved:", settings); setSaved(true); setTimeout(() => setSaved(false), 2000); };
    return (
        <div className="p-8"><h1 className="text-3xl font-bold mb-6">Settings</h1><div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto space-y-8"><div><h2 className="text-xl font-bold mb-4">General</h2><label className="block text-sm font-medium text-gray-700">Default Website URL</label><input type="text" value={settings.defaultUrl} onChange={(e) => setSettings({...settings, defaultUrl: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div><div><h2 className="text-xl font-bold mb-4">Notifications</h2><div className="space-y-4"><div className="flex items-center justify-between"><span className="flex-grow flex flex-col"><span className="text-sm font-medium text-gray-900">Weekly Reports</span><span className="text-sm text-gray-500">Receive a summary of your site's performance every Monday.</span></span><button onClick={() => handleToggle('weeklyReports')} className={`toggle-btn ${settings.notifications.weeklyReports ? 'bg-blue-600' : 'bg-gray-200'}`}><span className={`toggle-dot ${settings.notifications.weeklyReports ? 'translate-x-6' : 'translate-x-1'}`}></span></button></div><div className="flex items-center justify-between"><span className="flex-grow flex flex-col"><span className="text-sm font-medium text-gray-900">Keyword Alerts</span><span className="text-sm text-gray-500">Get notified of significant changes in your keyword rankings.</span></span><button onClick={() => handleToggle('keywordAlerts')} className={`toggle-btn ${settings.notifications.keywordAlerts ? 'bg-blue-600' : 'bg-gray-200'}`}><span className={`toggle-dot ${settings.notifications.keywordAlerts ? 'translate-x-6' : 'translate-x-1'}`}></span></button></div></div></div><div className="border-t pt-6"><button onClick={handleSave} className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600">{saved ? 'Saved!' : 'Save Settings'}</button></div></div></div>
    );
};
const HelpAndSupport = () => {
    return (
        <div className="p-8"><h1 className="text-3xl font-bold mb-6">Help & Support</h1><div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto">
             <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
             <div className="space-y-4">
                <div>
                    <h3 className="font-semibold">How is the Ranking Score calculated?</h3>
                    <p className="text-gray-600">The Ranking Score is a weighted average of your Site Health (40%), Keywords in Top 10 (30%), Total Backlinks (20%), and Organic Traffic (10%).</p>
                </div>
                <div>
                    <h3 className="font-semibold">Where does the data come from?</h3>
                    <p className="text-gray-600">This MVP uses simulated data. In a full version, it would connect to services like Google Analytics and Google Search Console.</p>
                </div>
                <div>
                    <h3 className="font-semibold">How do I add more keywords to track?</h3>
                    <p className="text-gray-600">The "Add Keywords" button on the Keyword Rank Tracker page is a placeholder for the MVP. This functionality would be fully implemented in a future version.</p>
                </div>
             </div>
        </div></div>
    )
};
const Profile = ({ user, handleLogout, onUpdateUser, onUpdatePassword }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formState, setFormState] = useState({ displayName: user.displayName, email: user.email, website: user.website || '', bio: user.bio || '', photoURL: user.photoURL });
    const [passwordState, setPasswordState] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const fileInputRef = useRef(null);

    useEffect(() => {
        setFormState({ displayName: user.displayName, email: user.email, website: user.website || '', bio: user.bio || '', photoURL: user.photoURL });
    }, [user]);

    const handleSaveDetails = (e) => {
        e.preventDefault();
        onUpdateUser(formState);
        setMessage({ type: 'success', text: 'Profile details updated successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    const handleChangePassword = (e) => {
        e.preventDefault();
        if (passwordState.newPassword.length < 8) {
            setMessage({ type: 'error', text: 'New password must be at least 8 characters long.' }); return;
        }
        if (passwordState.newPassword !== passwordState.confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match.' }); return;
        }
        const success = onUpdatePassword(user.username, passwordState.currentPassword, passwordState.newPassword);
        if (success) {
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setPasswordState({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } else {
            setMessage({ type: 'error', text: 'Incorrect current password.' });
        }
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };
    
    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                setFormState(prev => ({ ...prev, photoURL: loadEvent.target.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCancel = () => {
        setFormState({ displayName: user.displayName, email: user.email, website: user.website || '', bio: user.bio || '', photoURL: user.photoURL });
        setIsEditing(false);
        setMessage({ type: '', text: '' });
    };

    return (
        <div className="p-8"><h1 className="text-3xl font-bold mb-6">My Profile</h1><div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto">
            <div className="flex flex-col items-center text-center space-y-4 mb-8">
                <div className="relative">
                    <img className="h-32 w-32 rounded-full object-cover" src={formState.photoURL} alt="User avatar" />
                    {isEditing && (
                        <>
                            <input type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} className="hidden" />
                            <button onClick={() => fileInputRef.current.click()} className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md hover:bg-gray-100">
                                <Camera size={20} />
                            </button>
                        </>
                    )}
                </div>
                <div>
                    <h2 className="text-2xl font-bold">{user.displayName}</h2>
                    <p className="text-gray-500">{user.email}</p>
                </div>
            </div>
        
        {!isEditing ? (
            <div className="space-y-4">
                <div><h3 className="font-bold text-lg mb-2">Website</h3><p className="p-4 bg-gray-50 rounded-md border">{user.website || 'Not set'}</p></div>
                <div><h3 className="font-bold text-lg mb-2">Bio</h3><p className="p-4 bg-gray-50 rounded-md border">{user.bio || 'Not set'}</p></div>
                <button onClick={() => setIsEditing(true)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">Edit Profile</button>
            </div>
        ) : (
            <div>
                {message.text && <div className={`p-3 rounded-md mb-4 text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{message.text}</div>}
                <form onSubmit={handleSaveDetails} className="space-y-4 pb-6 border-b">
                    <h3 className="text-xl font-bold">Edit Details</h3>
                    <div><label className="block text-sm font-medium text-gray-700">Display Name</label><input type="text" value={formState.displayName} onChange={(e) => setFormState({...formState, displayName: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Email Address</label><input type="email" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Website URL</label><input type="url" value={formState.website} onChange={(e) => setFormState({...formState, website: e.target.value})} placeholder="https://your-website.com" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Bio</label><textarea rows="3" value={formState.bio} onChange={(e) => setFormState({...formState, bio: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"></textarea></div>
                    <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600">Save Details</button>
                </form>
                <form onSubmit={handleChangePassword} className="space-y-4 pt-6">
                    <h3 className="text-xl font-bold">Change Password</h3>
                    <div><label className="block text-sm font-medium text-gray-700">Current Password</label><input type="password" value={passwordState.currentPassword} onChange={(e) => setPasswordState({...passwordState, currentPassword: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">New Password</label><input type="password" value={passwordState.newPassword} onChange={(e) => setPasswordState({...passwordState, newPassword: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Confirm New Password</label><input type="password" value={passwordState.confirmPassword} onChange={(e) => setPasswordState({...passwordState, confirmPassword: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                    <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">Update Password</button>
                </form>
                 <div className="mt-8 flex justify-end">
                    <button type="button" onClick={handleCancel} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300">Done Editing</button>
                </div>
            </div>
        )}
        <div className="mt-8 border-t pt-6"><button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 flex items-center"><LogOut size={18} className="mr-2" />Logout</button></div></div></div>
    );
};

// --- Login Page ---
const LoginPage = ({ onLogin, onSignUp, users }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Simulate password hashing
    const hashPassword = (pwd) => `hashed_${pwd}_salt`;

    const handleLogin = (e) => {
        e.preventDefault();
        const user = users.find(u => u.username === username);
        if (user && user.passwordHash === hashPassword(password)) {
            onLogin(user);
        } else {
            setError('Invalid username or password');
        }
    };

    const handleSignUp = (e) => {
        e.preventDefault();
        if (users.find(u => u.username === username)) {
            setError('Username already exists');
            return;
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }
        const newUser = {
            displayName,
            username,
            passwordHash: hashPassword(password),
            email: `${username}@example.com`,
            photoURL: `https://i.pravatar.cc/150?u=${username}@example.com`,
            website: '',
            bio: ''
        };
        onSignUp(newUser);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="p-8 bg-white rounded-lg shadow-md max-w-sm w-full">
                <h1 className="text-3xl font-bold mb-2 text-center">SEO Tool ✨</h1>
                <p className="text-gray-600 mb-8 text-center">{isLoginView ? 'Sign in to continue' : 'Create a new account'}</p>
                
                {isLoginView ? (
                    <form onSubmit={handleLogin} className="space-y-6 text-left">
                        <div><label className="text-sm font-medium text-gray-700">Username</label><input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                        <div className="relative"><label className="text-sm font-medium text-gray-700">Password</label><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 top-6 pr-3 flex items-center text-gray-500">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600">Sign In</button>
                    </form>
                ) : (
                    <form onSubmit={handleSignUp} className="space-y-6 text-left">
                        <div><label className="text-sm font-medium text-gray-700">Full Name</label><input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                        <div><label className="text-sm font-medium text-gray-700">Username</label><input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /></div>
                        <div className="relative"><label className="text-sm font-medium text-gray-700">Password</label><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 top-6 pr-3 flex items-center text-gray-500">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        <button type="submit" className="w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600">Create Account</button>
                    </form>
                )}
                
                <div className="mt-6 text-center">
                    <button onClick={() => { setIsLoginView(!isLoginView); setError(''); }} className="text-sm text-blue-500 hover:underline">
                        {isLoginView ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Main App Layout ---
const AppLayout = ({ user, onLogout, onUpdateUser, onUpdatePassword }) => {
    const [activeView, setActiveView] = useState('dashboard');
    return (<div className="flex bg-gray-100 font-sans h-screen overflow-hidden"><Sidebar activeView={activeView} setActiveView={setActiveView} user={user} onLogout={onLogout} /><main className="flex-1 overflow-y-auto">{(() => {
        switch (activeView) {
            case 'dashboard': return <Dashboard />;
            case 'keywords': return <KeywordTracker />;
            case 'onpage': return <OnPageSEO />;
            case 'reports': return <Reports />;
            case 'settings': return <SettingsComponent />;
            case 'help': return <HelpAndSupport />;
            case 'profile': return <Profile user={user} handleLogout={onLogout} onUpdateUser={onUpdateUser} onUpdatePassword={onUpdatePassword} />;
            default: return <div className="p-8"><h1 className="text-3xl font-bold">Page Not Found</h1></div>;
        }
    })()}</main></div>);
};
const Sidebar = ({ activeView, setActiveView, user, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: BarChart2 }, { id: 'keywords', name: 'Keyword Tracker', icon: Search },
    { id: 'onpage', name: 'On-Page SEO', icon: Target }, { id: 'reports', name: 'Reports', icon: FileText },
  ];
  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col h-screen">
      <div className="p-6 text-2xl font-bold border-b border-gray-700 flex-shrink-0">
        SEO Tool ✨
      </div>
      <div className="flex-1 overflow-y-auto">
          <nav className="p-4">
            <ul>{menuItems.map(item => (<li key={item.id}><a href="#" onClick={(e) => { e.preventDefault(); setActiveView(item.id); }} className={`flex items-center px-4 py-3 rounded-md transition-colors ${activeView === item.id ? 'bg-gray-700' : 'hover:bg-gray-700'}`}><item.icon className="mr-3" />{item.name}</a></li>))}</ul>
          </nav>
          <div className="p-4 border-t border-gray-700">
            <div className="flex items-center mb-4 p-2 rounded-md bg-gray-900/50">
                <img src={user.photoURL} alt="User" className="w-10 h-10 rounded-full object-cover" />
                <div className="ml-3">
                    <p className="text-sm font-semibold text-white">{user.displayName}</p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                </div>
            </div>
            <ul>
                <li><a href="#" onClick={(e) => {e.preventDefault(); setActiveView('settings')}} className={`flex items-center px-4 py-3 rounded-md transition-colors ${activeView === 'settings' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}><Settings className="mr-3" />Settings</a></li>
                <li><a href="#" onClick={(e) => {e.preventDefault(); setActiveView('help')}} className={`flex items-center px-4 py-3 rounded-md transition-colors ${activeView === 'help' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}><HelpCircle className="mr-3" />Help</a></li>
                <li><a href="#" onClick={(e) => {e.preventDefault(); setActiveView('profile')}} className={`flex items-center px-4 py-3 rounded-md transition-colors ${activeView === 'profile' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}><User className="mr-3" />Profile</a></li>
                <li><a href="#" onClick={onLogout} className="flex items-center px-4 py-3 rounded-md hover:bg-gray-700"><LogOut className="mr-3" />Logout</a></li>
            </ul>
          </div>
      </div>
    </div>
  );
};

export default function App() {
    // Simulate password hashing
    const hashPassword = (pwd) => `hashed_${pwd}_salt`;

    const [users, setUsers] = useState([
        {
            username: 'admin',
            passwordHash: hashPassword('password'),
            displayName: 'Admin User',
            email: 'admin@example.com',
            photoURL: 'https://i.pravatar.cc/150?u=admin@example.com',
            website: 'https://example.com',
            bio: 'Default administrator account.'
        }
    ]);
    const [loggedInUser, setLoggedInUser] = useState(null);

    const handleUpdateUser = (updatedData) => {
        const updatedUser = { ...loggedInUser, ...updatedData };
        setLoggedInUser(updatedUser);
        setUsers(currentUsers => currentUsers.map(u => 
            u.username === loggedInUser.username ? updatedUser : u
        ));
    };
    
    const handleUpdatePassword = (username, currentPassword, newPassword) => {
        const user = users.find(u => u.username === username);
        if (user && user.passwordHash === hashPassword(currentPassword)) {
            const updatedUser = { ...user, passwordHash: hashPassword(newPassword) };
            setUsers(currentUsers => currentUsers.map(u => 
                u.username === username ? updatedUser : u
            ));
            return true;
        }
        return false;
    };
    
    const handleSignUp = (newUser) => {
        setUsers(currentUsers => [...currentUsers, newUser]);
        setLoggedInUser(newUser);
    };

    return (
        <>{loggedInUser ? <AppLayout user={loggedInUser} onLogout={() => setLoggedInUser(null)} onUpdateUser={handleUpdateUser} onUpdatePassword={handleUpdatePassword} /> : <LoginPage onLogin={setLoggedInUser} onSignUp={handleSignUp} users={users} />}<style>{`.loader { border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; } @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .prose pre { background-color: transparent; padding: 0; } .toggle-btn { width: 52px; height: 32px; border-radius: 9999px; position: relative; transition: background-color 0.2s ease-in-out; } .toggle-dot { display: block; width: 24px; height: 24px; background-color: white; border-radius: 50%; position: absolute; top: 4px; transition: transform 0.2s ease-in-out; }`}</style></>
    );
}