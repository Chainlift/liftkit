import Link from "next/link";
import { Button, Container, Section, Card } from "liftkit";
import { SiteHeader } from "@/components/site-header";
import { SiteSearch } from "@/components/site-search";
import { ComponentMosaicV2 } from "@/app/docs/lib/component-mosaic-v2";
import { WaveLogo } from "@/components/wave-logo/wave-logo";
import { RandomSlogan } from "@/components/random-slogan";
import "./home.css";

export default function Home() {
  return (
    <div className="w-full">
      <SiteHeader>
        <SiteSearch />
      </SiteHeader>
      <Section className="bg-surface text-align-center" padding="lg">
        <Container maxWidth="none" className="items-center">
          <div className="flex-v " style={{ width: "100vw" }}>
            <WaveLogo
              className="home-logo self-center mb-lg"
              style={{ width: "95vw" }}
            />
            <RandomSlogan className="home-slogan relative display2-bold mt-sm mb-md color-secondary" />
          </div>
          <div>
            <Button
              fontClass="title2"
              className="home-cta self-start shadow-lg mb-md"
              render={<Link href="/docs" />}
              nativeButton={false}
              label="Make your own"
            ></Button>
          </div>
        </Container>
      </Section>
      <Section padding="lg">
        <Card scaleFactor="title2" className="shadow-md">
          <ComponentMosaicV2 />
        </Card>
      </Section>
    </div>
  );
}
