'use client';

import { characters } from '@/lib/game-config';
import type { Character, SceneCategory, SubScene } from '@/lib/game-types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface CharacterSelectorProps {
  sceneCategory: SceneCategory;
  subScene: SubScene;
  onSelect: (character: Character) => void;
  onBack: () => void;
}

export function CharacterSelector({ sceneCategory, subScene, onSelect, onBack }: CharacterSelectorProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold">选择角色性格</h2>
          <p className="text-sm text-muted-foreground truncate">
            场景：<span className="text-primary font-medium">{sceneCategory.icon} {sceneCategory.name} · {subScene.name}</span>
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {characters.map((character) => (
          <Card
            key={character.id}
            className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-200"
            onClick={() => onSelect(character)}
          >
            <CardContent className="py-4 px-4">
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="text-3xl">{character.avatar}</span>
                <h3 className="font-semibold text-sm">{character.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {character.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
