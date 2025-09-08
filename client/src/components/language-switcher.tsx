import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/hooks/use-language";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <Select value={language} onValueChange={setLanguage}>
      <SelectTrigger 
        className="w-20 bg-secondary border-border touch-manipulation select-none" 
        data-testid="select-language"
        style={{ touchAction: 'manipulation' }}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent 
        className="z-[9999] bg-popover border-border"
        sideOffset={5}
        alignOffset={0}
        position="popper"
        avoidCollisions={true}
        collisionPadding={8}
      >
        <SelectItem value="en" className="touch-manipulation cursor-pointer">
          EN
        </SelectItem>
        <SelectItem value="pt" className="touch-manipulation cursor-pointer">
          PT
        </SelectItem>
        <SelectItem value="es" className="touch-manipulation cursor-pointer">
          ES
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
