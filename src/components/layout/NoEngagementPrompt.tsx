import { Briefcase, Plus } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getTranslations } from '../../data/i18n';
import { Button } from '../ui/button';

interface NoEngagementPromptProps {
  moduleName: string;
  description: string;
}

export function NoEngagementPrompt({ moduleName, description }: NoEngagementPromptProps) {
  const { setActiveSection, settings } = useOpenROE();
  const t = getTranslations(settings.language);

  return (
    <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#222226] p-8 sm:p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#7E22CE]/35 bg-[#7E22CE]/10 text-[#7E22CE] dark:text-[#C084FC]">
          <Briefcase className="h-6 w-6" />
        </div>
        <div className="space-y-1.5 max-w-lg mx-auto">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {t.common.selectOrCreateTitle(moduleName)}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">{description}</p>
        </div>
        <div className="pt-2">
          <Button type="button" onClick={() => setActiveSection('engagements')}>
            <Plus className="h-4 w-4" />
            {t.common.goToEngagements}
          </Button>
        </div>
      </div>
    </div>
  );
}
