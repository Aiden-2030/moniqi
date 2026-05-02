'use client';

import { useState } from 'react';
import { sceneCategories } from '@/lib/game-config';
import type { SceneCategory, SubScene } from '@/lib/game-types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface SceneSelectorProps {
  onSelect: (category: SceneCategory, subScene: SubScene) => void;
}

export function SceneSelector({ onSelect }: SceneSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<SceneCategory | null>(null);

  const handleSelectCategory = (category: SceneCategory) => {
    setSelectedCategory(category);
  };

  const handleSelectSubScene = (subScene: SubScene) => {
    if (selectedCategory) {
      onSelect(selectedCategory, subScene);
    }
  };

  const handleBack = () => {
    setSelectedCategory(null);
  };

  // 显示分类选择
  if (!selectedCategory) {
    return (
      <div className="flex flex-col gap-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">选择场景类型</h2>
          <p className="text-muted-foreground">你想在哪种关系中练习哄人？</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {sceneCategories.map((category) => (
            <Card
              key={category.id}
              className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-200 hover:scale-[1.02]"
              onClick={() => handleSelectCategory(category)}
            >
              <CardHeader className="pb-2">
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="text-4xl">{category.icon}</span>
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-center">
                <CardDescription className="text-xs">
                  {category.subScenes.length} 种具体场景
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // 显示具体场景选择
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h2 className="text-xl font-bold">{selectedCategory.icon} {selectedCategory.name}</h2>
          <p className="text-sm text-muted-foreground">选择具体场景</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2">
        {selectedCategory.subScenes.map((subScene) => (
          <Card
            key={subScene.id}
            className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-200"
            onClick={() => handleSelectSubScene(subScene)}
          >
            <CardContent className="py-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-sm">{subScene.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{subScene.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
