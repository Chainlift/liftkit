import Link from "next/link";
import { Button, Container, Section } from "liftkit";
import { SiteHeader } from "@/components/site-header";
import { SiteSearch } from "@/components/site-search";
import { ComponentMosaicV2 } from "@/app/docs/lib/component-mosaic-v2";
import { LiftKitLogo } from "@/components/liftkit-logo";
import { RandomSlogan } from "@/components/random-slogan";
import { RandomizeButton } from "@/components/random-theme-button";

export default function Home() {
  return (
    <div className="w-full">
      <SiteHeader>
        <SiteSearch />
      </SiteHeader>
      <Section className="text-align-center" padding="3xl">
        <Container maxWidth="none" className="items-center">
          <div className="flex-v" style={{width: "clamp(320px, 50vw, 992px)"}}>
            <LiftKitLogo className="self-center" />
            <div>
              <RandomSlogan className="display2-bold mt-sm mb-sm color-onsurfacelow"  />
            </div>
          </div>
          <div className="flex-h items-center gap-sm">
            <Button fontClass="title3" className="self-start" render={<Link href="/docs" />} nativeButton={false}>
              Get started
            </Button>
            <RandomizeButton fontClass="title3" />
          </div>
        </Container>
      </Section>
      <Section padding="lg">
        <ComponentMosaicV2 />
      </Section>
    </div>
  );
}
