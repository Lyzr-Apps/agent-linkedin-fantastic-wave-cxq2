'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

import { FiSend, FiCopy, FiUser, FiMessageSquare, FiTrendingUp, FiEdit3, FiCheck, FiAlertCircle, FiTarget } from 'react-icons/fi'
import { HiOutlineSparkles, HiOutlineLightBulb } from 'react-icons/hi'
import { RiLinkedinFill } from 'react-icons/ri'

const AGENT_ID = '699ecb320c8cf263f9585e62'

const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 100%',
  '--card-foreground': '222 47% 11%',
  '--primary': '201 100% 36%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '210 20% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--muted': '210 20% 96%',
  '--muted-foreground': '215 16% 47%',
  '--accent': '201 100% 36%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--border': '214 20% 90%',
  '--input': '214 20% 90%',
  '--ring': '201 100% 36%',
  '--radius': '0.5rem',
} as React.CSSProperties

interface AgentResponse {
  task_type?: string
  post_content?: string
  hashtags?: string
  hook_line?: string
  call_to_action?: string
  tone?: string
  engagement_tips?: string
  best_practices?: string
  connection_message?: string
  message_context?: string
  additional_suggestions?: string
  summary?: string
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2 transition-all duration-200">
      {copied ? (
        <>
          <FiCheck className="h-3.5 w-3.5 text-green-600" />
          <span className="text-green-600">Copied!</span>
        </>
      ) : (
        <>
          <FiCopy className="h-3.5 w-3.5" />
          <span>{label ?? 'Copy'}</span>
        </>
      )}
    </Button>
  )
}

function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-[#0077B5]" />
      <p className="text-sm text-muted-foreground">{message ?? 'Generating...'}</p>
    </div>
  )
}

const SAMPLE_POST: AgentResponse = {
  task_type: 'post_creation',
  post_content: "I used to think hustle culture was the only path to success.\n\nBut after burning out twice, I learned something counterintuitive:\n\n**The best work happens when you're rested, not exhausted.**\n\nHere are 5 lessons that transformed my productivity:\n\n1. **Deep work blocks** - 90-minute focused sessions beat 8 hours of shallow work\n2. **Strategic rest** - Downtime is not lazy; it's where creativity happens\n3. **Say no more** - Every yes to something is a no to something else\n4. **Async communication** - Not every message needs an instant reply\n5. **Measure output, not hours** - Results matter, not time at a desk\n\nThe shift from 'busy' to 'productive' was the best career decision I ever made.",
  hashtags: '#Productivity, #WorkLifeBalance, #Leadership, #CareerGrowth, #ProfessionalDevelopment',
  hook_line: 'I used to think hustle culture was the only path to success.',
  call_to_action: 'What productivity lesson took you the longest to learn? Share in the comments below!',
  tone: 'thought-leadership',
  engagement_tips: "- Post during peak hours (Tuesday-Thursday, 8-10 AM)\n- Respond to every comment within the first hour\n- Ask a specific question to encourage discussion\n- Use line breaks for readability",
  best_practices: "- Keep paragraphs to 1-2 lines for mobile readability\n- Use numbered lists to increase dwell time\n- Include a personal story to build relatability\n- End with a question to boost comments",
  additional_suggestions: "Consider creating a carousel version of the 5 tips for higher engagement. You could also follow up with a poll asking which tip resonates most.",
  summary: "A thought-leadership post about productivity vs. hustle culture, with 5 actionable lessons and a strong call to action for engagement."
}

const SAMPLE_ENGAGEMENT: AgentResponse = {
  task_type: 'engagement_analysis',
  engagement_tips: "### Content Strategy\n- **Post consistently** - 3-5 times per week builds momentum\n- **Use the 80/20 rule** - 80% value, 20% promotion\n- **Engage before posting** - Spend 15 min commenting on others' posts before publishing yours\n\n### Timing & Format\n- **Best times**: Tuesday-Thursday, 8-10 AM in your timezone\n- **Use carousels** for 2-3x more reach than text-only\n- **Videos under 90 seconds** get the highest completion rates\n\n### Engagement Hacks\n- Reply to every comment in the first 60 minutes\n- Tag relevant people (but don't over-tag)\n- Use 3-5 relevant hashtags, not 30",
  best_practices: "1. **Write for scanners** - Use bold, bullets, and short paragraphs\n2. **Hook in the first line** - You have 2 seconds to grab attention\n3. **Personal stories outperform tips** - Show vulnerability\n4. **Avoid external links in posts** - LinkedIn deprioritizes them\n5. **Repurpose top content** - Your best post 3 months ago is new to 90% of your audience",
  summary: "Focus on consistency, timing, and authentic engagement. Carousels and personal stories drive the highest engagement rates on LinkedIn in 2024.",
  additional_suggestions: "Try LinkedIn newsletters for subscriber growth. Also consider LinkedIn Live for real-time engagement - live videos get 24x more comments than regular video posts."
}

const SAMPLE_CONNECTION: AgentResponse = {
  task_type: 'connection_outreach',
  connection_message: "Hi Sarah,\n\nI came across your recent article on sustainable supply chain practices and found your insights on circular economy models fascinating.\n\nAs a Supply Chain Director at GreenTech Solutions, I'm working on similar initiatives and would love to exchange ideas.\n\nWould you be open to connecting? I think there's a lot we could learn from each other's experiences in driving sustainable operations.\n\nBest regards",
  message_context: "This message was personalized based on the recipient's expertise in sustainability and supply chain management. It references specific work (their article) to show genuine interest, establishes common ground through shared professional focus, and offers mutual value rather than one-sided networking.",
  additional_suggestions: "After connecting, consider:\n- Commenting on their recent posts to stay visible\n- Sharing a relevant resource within the first week\n- Suggesting a 15-minute virtual coffee after a few interactions\n- Introducing them to someone in your network who shares their interests"
}

// Post Creator Tab
function PostCreatorTab({
  sampleMode,
  postResult,
  setPostResult,
  setActiveAgentId,
}: {
  sampleMode: boolean
  postResult: AgentResponse | null
  setPostResult: (r: AgentResponse | null) => void
  setActiveAgentId: (id: string | null) => void
}) {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('professional')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayData = sampleMode ? SAMPLE_POST : postResult
  const hashtagArray = (displayData?.hashtags ?? '')
    .split(',')
    .map((h: string) => h.trim())
    .filter((h: string) => h.length > 0)

  const handleGenerate = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const message = `Create a LinkedIn post about: ${topic}. Tone: ${tone}. Task type: post_creation`
    const result = await callAIAgent(message, AGENT_ID)

    if (result?.success && result?.response?.status === 'success') {
      setPostResult(result.response.result as AgentResponse)
    } else {
      setError(result?.response?.message ?? 'Failed to generate post. Please try again.')
    }

    setLoading(false)
    setActiveAgentId(null)
  }

  return (
    <div className="space-y-6">
      <Card className="border border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FiEdit3 className="h-5 w-5 text-[#0077B5]" />
            Create a LinkedIn Post
          </CardTitle>
          <CardDescription>Enter a topic or idea and select a tone to generate an engaging LinkedIn post.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="post-topic">Topic or Idea</Label>
            <Textarea
              id="post-topic"
              placeholder="e.g., The importance of work-life balance in tech, Leadership lessons from failures, AI in healthcare..."
              value={sampleMode ? 'Productivity vs. hustle culture - why working smarter beats working harder' : topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={3}
              disabled={sampleMode}
              className="resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="post-tone">Tone</Label>
            <Select value={sampleMode ? 'thought-leadership' : tone} onValueChange={(val) => setTone(val)} disabled={sampleMode}>
              <SelectTrigger id="post-tone">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="thought-leadership">Thought Leadership</SelectItem>
                <SelectItem value="storytelling">Storytelling</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 text-red-700 text-sm">
              <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} disabled={loading || sampleMode || !topic.trim()} className="gap-2 bg-[#0077B5] hover:bg-[#005f94] text-white">
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <HiOutlineSparkles className="h-4 w-4" />
                Generate Post
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {loading && <LoadingSpinner message="Crafting your LinkedIn post..." />}

      {!loading && displayData && (
        <div className="space-y-4">
          {displayData.hook_line && (
            <Card className="border-l-4 border-l-[#0077B5] shadow-sm">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Hook Line</p>
                    <p className="text-base font-semibold text-foreground">{displayData.hook_line}</p>
                  </div>
                  <CopyButton text={displayData.hook_line} />
                </div>
              </CardContent>
            </Card>
          )}

          {displayData.post_content && (
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#0077B5] flex items-center justify-center text-white">
                      <FiUser className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Your Name</p>
                      <p className="text-xs text-muted-foreground">Your Headline | Just now</p>
                    </div>
                  </div>
                  <RiLinkedinFill className="h-5 w-5 text-[#0077B5]" />
                </div>
              </CardHeader>
              <CardContent className="pt-2 pb-4">
                <div className="prose prose-sm max-w-none">
                  {renderMarkdown(displayData.post_content)}
                </div>
                {hashtagArray.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {hashtagArray.map((tag: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="text-[#0077B5] bg-blue-50 hover:bg-blue-100 font-normal">
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </Badge>
                    ))}
                  </div>
                )}
                <Separator className="my-4" />
                <div className="flex items-center justify-between text-muted-foreground text-xs px-2">
                  <span>Like</span>
                  <span>Comment</span>
                  <span>Repost</span>
                  <span>Send</span>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-3 flex items-center justify-between">
                <CopyButton text={displayData.post_content + (displayData.hashtags ? '\n\n' + displayData.hashtags : '')} label="Copy Post" />
                {displayData.tone && (
                  <Badge variant="outline" className="capitalize">{displayData.tone}</Badge>
                )}
              </CardFooter>
            </Card>
          )}

          {displayData.call_to_action && (
            <Card className="shadow-sm">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <FiTarget className="h-5 w-5 text-[#0077B5] mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Call to Action</p>
                    <p className="text-sm text-foreground">{displayData.call_to_action}</p>
                  </div>
                  <CopyButton text={displayData.call_to_action} />
                </div>
              </CardContent>
            </Card>
          )}

          {displayData.engagement_tips && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FiTrendingUp className="h-4 w-4 text-[#0077B5]" />
                  Engagement Tips
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.engagement_tips)}</CardContent>
            </Card>
          )}

          {displayData.best_practices && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <HiOutlineLightBulb className="h-4 w-4 text-[#0077B5]" />
                  Best Practices
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.best_practices)}</CardContent>
            </Card>
          )}

          {displayData.additional_suggestions && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <HiOutlineSparkles className="h-4 w-4 text-[#0077B5]" />
                  Additional Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.additional_suggestions)}</CardContent>
            </Card>
          )}

          {displayData.summary && (
            <Card className="bg-blue-50/50 border-blue-100 shadow-sm">
              <CardContent className="pt-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Summary</p>
                <p className="text-sm text-foreground">{displayData.summary}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!loading && !displayData && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <FiEdit3 className="h-8 w-8 text-[#0077B5]" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">Ready to create</h3>
          <p className="text-sm text-muted-foreground max-w-sm">Enter a topic and select a tone to generate a professional LinkedIn post with hooks, hashtags, and engagement tips.</p>
        </div>
      )}
    </div>
  )
}

// Engagement Analyzer Tab
function EngagementTab({
  sampleMode,
  engagementResult,
  setEngagementResult,
  setActiveAgentId,
}: {
  sampleMode: boolean
  engagementResult: AgentResponse | null
  setEngagementResult: (r: AgentResponse | null) => void
  setActiveAgentId: (id: string | null) => void
}) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayData = sampleMode ? SAMPLE_ENGAGEMENT : engagementResult

  const handleAnalyze = async () => {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const message = `Analyze LinkedIn engagement for: ${query}. Task type: engagement_analysis`
    const result = await callAIAgent(message, AGENT_ID)

    if (result?.success && result?.response?.status === 'success') {
      setEngagementResult(result.response.result as AgentResponse)
    } else {
      setError(result?.response?.message ?? 'Failed to analyze engagement. Please try again.')
    }

    setLoading(false)
    setActiveAgentId(null)
  }

  return (
    <div className="space-y-6">
      <Card className="border border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FiTrendingUp className="h-5 w-5 text-[#0077B5]" />
            Engagement Analyzer
          </CardTitle>
          <CardDescription>Ask about engagement strategies, content performance, or how to grow your LinkedIn presence.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="engagement-query">Your Question</Label>
            <Textarea
              id="engagement-query"
              placeholder="e.g., How can I increase engagement on my LinkedIn posts? What content formats get the most reach?"
              value={sampleMode ? 'How do I increase engagement on my LinkedIn content and grow my audience?' : query}
              onChange={(e) => setQuery(e.target.value)}
              rows={3}
              disabled={sampleMode}
              className="resize-none"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 text-red-700 text-sm">
              <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleAnalyze} disabled={loading || sampleMode || !query.trim()} className="gap-2 bg-[#0077B5] hover:bg-[#005f94] text-white">
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Analyzing...
              </>
            ) : (
              <>
                <FiTrendingUp className="h-4 w-4" />
                Analyze
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {loading && <LoadingSpinner message="Analyzing engagement strategies..." />}

      {!loading && displayData && (
        <div className="space-y-4">
          {displayData.engagement_tips && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FiTrendingUp className="h-4 w-4 text-[#0077B5]" />
                    Engagement Tips
                  </CardTitle>
                  <CopyButton text={displayData.engagement_tips} label="Copy Tips" />
                </div>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.engagement_tips)}</CardContent>
            </Card>
          )}

          {displayData.best_practices && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <HiOutlineLightBulb className="h-4 w-4 text-[#0077B5]" />
                    Best Practices
                  </CardTitle>
                  <CopyButton text={displayData.best_practices} />
                </div>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.best_practices)}</CardContent>
            </Card>
          )}

          {displayData.summary && (
            <Card className="bg-blue-50/50 border-blue-100 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Key Takeaway</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground">{displayData.summary}</p>
              </CardContent>
            </Card>
          )}

          {displayData.additional_suggestions && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <HiOutlineSparkles className="h-4 w-4 text-[#0077B5]" />
                  Additional Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.additional_suggestions)}</CardContent>
            </Card>
          )}
        </div>
      )}

      {!loading && !displayData && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <FiTrendingUp className="h-8 w-8 text-[#0077B5]" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">Analyze your engagement</h3>
          <p className="text-sm text-muted-foreground max-w-sm">Ask any question about LinkedIn engagement, content strategy, or audience growth to get personalized tips.</p>
        </div>
      )}
    </div>
  )
}

// Connection Outreach Tab
function ConnectionTab({
  sampleMode,
  connectionResult,
  setConnectionResult,
  setActiveAgentId,
}: {
  sampleMode: boolean
  connectionResult: AgentResponse | null
  setConnectionResult: (r: AgentResponse | null) => void
  setActiveAgentId: (id: string | null) => void
}) {
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    industry: '',
    purpose: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayData = sampleMode ? SAMPLE_CONNECTION : connectionResult
  const isFormValid = formData.name.trim() && formData.purpose.trim()

  const handleGenerate = async () => {
    if (!isFormValid) return
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const message = `Write a personalized LinkedIn connection message. Recipient: ${formData.name}, Role: ${formData.role || 'not specified'}, Industry: ${formData.industry || 'not specified'}, Context: ${formData.purpose}. Task type: connection_outreach`
    const result = await callAIAgent(message, AGENT_ID)

    if (result?.success && result?.response?.status === 'success') {
      setConnectionResult(result.response.result as AgentResponse)
    } else {
      setError(result?.response?.message ?? 'Failed to generate message. Please try again.')
    }

    setLoading(false)
    setActiveAgentId(null)
  }

  return (
    <div className="space-y-6">
      <Card className="border border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FiMessageSquare className="h-5 w-5 text-[#0077B5]" />
            Connection Outreach
          </CardTitle>
          <CardDescription>Generate a personalized connection message to make a great first impression.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="conn-name">Recipient Name *</Label>
              <Input
                id="conn-name"
                placeholder="e.g., Sarah Johnson"
                value={sampleMode ? 'Sarah Johnson' : formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                disabled={sampleMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="conn-role">Role / Title</Label>
              <Input
                id="conn-role"
                placeholder="e.g., VP of Operations"
                value={sampleMode ? 'VP of Operations' : formData.role}
                onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                disabled={sampleMode}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="conn-industry">Industry</Label>
            <Input
              id="conn-industry"
              placeholder="e.g., Sustainable Technology"
              value={sampleMode ? 'Sustainable Technology' : formData.industry}
              onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
              disabled={sampleMode}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="conn-purpose">Purpose / Context *</Label>
            <Textarea
              id="conn-purpose"
              placeholder="e.g., I read their article on sustainable supply chains and want to discuss circular economy models..."
              value={sampleMode ? 'I read their article on sustainable supply chain practices and want to discuss shared interests in circular economy.' : formData.purpose}
              onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
              rows={3}
              disabled={sampleMode}
              className="resize-none"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 text-red-700 text-sm">
              <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} disabled={loading || sampleMode || !isFormValid} className="gap-2 bg-[#0077B5] hover:bg-[#005f94] text-white">
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <FiSend className="h-4 w-4" />
                Generate Message
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {loading && <LoadingSpinner message="Crafting your connection message..." />}

      {!loading && displayData && (
        <div className="space-y-4">
          {displayData.connection_message && (
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#0077B5] to-[#00a0dc] flex items-center justify-center text-white">
                      <FiMessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Connection Message Preview</p>
                      <p className="text-xs text-muted-foreground">Personalized outreach</p>
                    </div>
                  </div>
                  <CopyButton text={displayData.connection_message} label="Copy Message" />
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="pt-4">
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  {renderMarkdown(displayData.connection_message)}
                </div>
              </CardContent>
            </Card>
          )}

          {displayData.message_context && (
            <Card className="shadow-sm border-l-4 border-l-[#0077B5]">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <HiOutlineLightBulb className="h-4 w-4 text-[#0077B5]" />
                  Why This Approach
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{displayData.message_context}</p>
              </CardContent>
            </Card>
          )}

          {displayData.additional_suggestions && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <HiOutlineSparkles className="h-4 w-4 text-[#0077B5]" />
                  Follow-up Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData.additional_suggestions)}</CardContent>
            </Card>
          )}
        </div>
      )}

      {!loading && !displayData && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <FiUser className="h-8 w-8 text-[#0077B5]" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">Connect with anyone</h3>
          <p className="text-sm text-muted-foreground max-w-sm">Fill in the recipient details and context to generate a personalized, professional connection message.</p>
        </div>
      )}
    </div>
  )
}

// Agent Info Card
function AgentInfoCard({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="shadow-sm border border-border">
      <CardContent className="pt-4 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("h-2.5 w-2.5 rounded-full", activeAgentId ? "bg-green-500 animate-pulse" : "bg-muted-foreground/40")} />
            <div>
              <p className="text-xs font-medium text-foreground">LinkedIn Automation Agent</p>
              <p className="text-xs text-muted-foreground">GPT-4.1 | Post Creation, Engagement Analysis, Connection Outreach</p>
            </div>
          </div>
          <Badge variant={activeAgentId ? "default" : "secondary"} className={cn("text-xs", activeAgentId && "bg-[#0077B5]")}>
            {activeAgentId ? 'Active' : 'Idle'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

// ErrorBoundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [sampleMode, setSampleMode] = useState(false)
  const [activeTab, setActiveTab] = useState('post')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [postResult, setPostResult] = useState<AgentResponse | null>(null)
  const [engagementResult, setEngagementResult] = useState<AgentResponse | null>(null)
  const [connectionResult, setConnectionResult] = useState<AgentResponse | null>(null)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        <header className="bg-white border-b border-border sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-[#0077B5] flex items-center justify-center shadow-md shadow-blue-200">
                  <RiLinkedinFill className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground tracking-tight">LinkedIn Automation</h1>
                  <p className="text-xs text-muted-foreground">AI-Powered Content & Networking Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-muted/60">
              <TabsTrigger value="post" className="gap-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <FiEdit3 className="h-4 w-4" />
                <span className="hidden sm:inline">Post Creator</span>
                <span className="sm:hidden">Post</span>
              </TabsTrigger>
              <TabsTrigger value="engagement" className="gap-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <FiTrendingUp className="h-4 w-4" />
                <span className="hidden sm:inline">Engagement</span>
                <span className="sm:hidden">Engage</span>
              </TabsTrigger>
              <TabsTrigger value="connection" className="gap-2 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <FiMessageSquare className="h-4 w-4" />
                <span className="hidden sm:inline">Outreach</span>
                <span className="sm:hidden">Connect</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="post" className="mt-0">
              <PostCreatorTab sampleMode={sampleMode} postResult={postResult} setPostResult={setPostResult} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />
            </TabsContent>

            <TabsContent value="engagement" className="mt-0">
              <EngagementTab sampleMode={sampleMode} engagementResult={engagementResult} setEngagementResult={setEngagementResult} setActiveAgentId={setActiveAgentId} />
            </TabsContent>

            <TabsContent value="connection" className="mt-0">
              <ConnectionTab sampleMode={sampleMode} connectionResult={connectionResult} setConnectionResult={setConnectionResult} setActiveAgentId={setActiveAgentId} />
            </TabsContent>
          </Tabs>

          <div className="mt-8 pb-6">
            <AgentInfoCard activeAgentId={activeAgentId} />
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
