import { notFound } from "next/navigation";
import { getPrompt, PROMPTS } from "../../data/prompts";
import PromptDetailClient from "./prompt-detail-client";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROMPTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const prompt = getPrompt(slug);
  if (!prompt) return {};
  return {
    title: `${prompt.title} — Prompt 广场 · 切切贴`,
    description: prompt.description,
  };
}

export default async function PromptDetailPage({ params }: Props) {
  const { slug } = await params;
  const prompt = getPrompt(slug);
  if (!prompt) notFound();
  return <PromptDetailClient prompt={prompt} />;
}
