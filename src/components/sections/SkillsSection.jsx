import Section from '../ui/Section.jsx'
import SkillGroup from '../ui/SkillGroup.jsx'
import { skillGroups } from '../../data/skills.js'

const featuredGroups = skillGroups.filter((group) => group.featured)
const otherGroups = skillGroups.filter((group) => !group.featured)

export default function SkillsSection() {
  return (
    <Section id="skills" titleKey="sections.skills.title">
      <div className="space-y-4">
        {featuredGroups.map((group) => (
          <SkillGroup key={group.id} group={group} />
        ))}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {otherGroups.map((group) => (
            <SkillGroup key={group.id} group={group} className="sm:odd:last:col-span-2" />
          ))}
        </div>
      </div>
    </Section>
  )
}
